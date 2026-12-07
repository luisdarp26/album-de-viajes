create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table if not exists private.admins (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
insert into private.admins(user_id) values ('98a1cc0c-a733-489a-846f-e49eff2db9be') on conflict do nothing;
create or replace function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from private.admins where user_id = (select auth.uid()));
$$;

create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade, email text not null, nombre text not null default '', created_at timestamptz not null default now());
alter table public.profiles enable row level security;
revoke all on public.profiles from anon;
grant select on public.profiles to authenticated;
insert into public.profiles(id,email,nombre,created_at) select id, coalesce(email,''), coalesce(raw_user_meta_data->>'nombre',''), created_at from auth.users on conflict (id) do nothing;
create or replace function private.sync_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,email,nombre,created_at) values (new.id, coalesce(new.email,''), coalesce(new.raw_user_meta_data->>'nombre',''), new.created_at)
  on conflict (id) do update set email = excluded.email, nombre = excluded.nombre;
  return new;
end $$;
drop trigger if exists on_auth_user_sync on auth.users;
create trigger on_auth_user_sync after insert or update of email, raw_user_meta_data on auth.users for each row execute function private.sync_profile();

create table if not exists public.album_members (
  album_id uuid not null references public.albums(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  puede_cargar boolean not null default false, puede_editar boolean not null default false, puede_borrar boolean not null default false,
  estado text not null default 'pendiente' check (estado in ('pendiente','aceptada')),
  invitado_por uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (album_id, user_id));
create index if not exists album_members_user_idx on public.album_members(user_id);
alter table public.album_members enable row level security;
revoke all on public.album_members from anon;
grant select, update, delete on public.album_members to authenticated;

create or replace function private.album_owner(a uuid) returns uuid language sql stable security definer set search_path='' as $$ select user_id from public.albums where id = a; $$;
create or replace function private.album_perm(a uuid, perm text) returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.albums where id = a and user_id = (select auth.uid()))
      or exists (select 1 from public.album_members m where m.album_id = a and m.user_id = (select auth.uid()) and m.estado = 'aceptada'
                 and case perm when 'ver' then true when 'cargar' then m.puede_cargar when 'editar' then m.puede_editar
                   when 'borrar' then m.puede_borrar when 'escribir' then (m.puede_cargar or m.puede_editar or m.puede_borrar) else false end);
$$;
create or replace function private.is_invited(a uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.album_members m where m.album_id = a and m.user_id = (select auth.uid()));
$$;
create or replace function private.shares_with(other uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.album_members m join public.albums a on a.id = m.album_id
    where (a.user_id = (select auth.uid()) and m.user_id = other) or (m.user_id = (select auth.uid()) and a.user_id = other));
$$;
create or replace function private.section_perm(s text, perm text) returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.sections x where x.id::text = s and private.album_perm(x.album_id, perm));
$$;
revoke execute on all functions in schema private from public, anon;
grant execute on function private.is_admin(), private.album_owner(uuid), private.album_perm(uuid,text), private.is_invited(uuid), private.shares_with(uuid), private.section_perm(text,text) to authenticated;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.is_admin()) or private.shares_with(id));
drop policy if exists "members_select" on public.album_members;
drop policy if exists "members_update_owner" on public.album_members;
drop policy if exists "members_delete" on public.album_members;
create policy "members_select" on public.album_members for select to authenticated using (user_id = (select auth.uid()) or private.album_owner(album_id) = (select auth.uid()));
create policy "members_update_owner" on public.album_members for update to authenticated using (private.album_owner(album_id) = (select auth.uid())) with check (private.album_owner(album_id) = (select auth.uid()));
create policy "members_delete" on public.album_members for delete to authenticated using (user_id = (select auth.uid()) or private.album_owner(album_id) = (select auth.uid()));

drop policy if exists "albums_select_own" on public.albums;
drop policy if exists "albums_select" on public.albums;
create policy "albums_select" on public.albums for select to authenticated using (user_id = (select auth.uid()) or private.is_invited(id));

drop policy if exists "sections_select_own" on public.sections;
drop policy if exists "sections_insert_own" on public.sections;
drop policy if exists "sections_update_own" on public.sections;
drop policy if exists "sections_delete_own" on public.sections;
drop policy if exists "sections_select" on public.sections;
drop policy if exists "sections_insert" on public.sections;
drop policy if exists "sections_update" on public.sections;
drop policy if exists "sections_delete" on public.sections;
alter table public.sections alter column user_id drop default;
create policy "sections_select" on public.sections for select to authenticated using (private.album_perm(album_id,'ver'));
create policy "sections_insert" on public.sections for insert to authenticated with check (private.album_perm(album_id,'cargar'));
create policy "sections_update" on public.sections for update to authenticated using (private.album_perm(album_id,'escribir')) with check (private.album_perm(album_id,'escribir'));
create policy "sections_delete" on public.sections for delete to authenticated using (private.album_perm(album_id,'borrar'));

create or replace function private.section_owner_fill() returns trigger language plpgsql security definer set search_path='' as $$
begin new.user_id := (select user_id from public.albums where id = new.album_id); return new; end $$;
drop trigger if exists sections_owner_fill on public.sections;
create trigger sections_owner_fill before insert on public.sections for each row execute function private.section_owner_fill();

create or replace function private.jdiff(o jsonb, n jsonb, k text, out added boolean, out removed boolean, out changed boolean) language sql immutable set search_path='' as $$
  select
    exists (select 1 from jsonb_array_elements(coalesce(n,'[]')) e where not exists (select 1 from jsonb_array_elements(coalesce(o,'[]')) f where f->>k = e->>k)),
    exists (select 1 from jsonb_array_elements(coalesce(o,'[]')) e where not exists (select 1 from jsonb_array_elements(coalesce(n,'[]')) f where f->>k = e->>k)),
    exists (select 1 from jsonb_array_elements(coalesce(n,'[]')) e join jsonb_array_elements(coalesce(o,'[]')) f on f->>k = e->>k where f <> e);
$$;
create or replace function private.check_section_update() returns trigger language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); m public.album_members; d record; a boolean := false; r boolean := false; c boolean := false;
begin
  new.user_id := old.user_id; new.album_id := old.album_id; new.id := old.id;
  if uid is null or uid = (select user_id from public.albums where id = old.album_id) then return new; end if;
  select * into m from public.album_members where album_id = old.album_id and user_id = uid and estado = 'aceptada';
  if not found then raise exception 'sin_permiso'; end if;
  select * into d from private.jdiff(old.lugares, new.lugares, 'id'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  select * into d from private.jdiff(old.hospedajes, new.hospedajes, 'id'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  select * into d from private.jdiff(old.gastos, new.gastos, 'id'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  select * into d from private.jdiff(old.fotos, new.fotos, 'path'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  if (new.nombre, new.sub, new.foto, new.tasas, new.wiki, new.orden) is distinct from (old.nombre, old.sub, old.foto, old.tasas, old.wiki, old.orden) then c := true; end if;
  if a and not m.puede_cargar then raise exception 'sin_permiso_cargar'; end if;
  if c and not m.puede_editar then raise exception 'sin_permiso_editar'; end if;
  if r and not m.puede_borrar then raise exception 'sin_permiso_borrar'; end if;
  return new;
end $$;
drop trigger if exists sections_check_update on public.sections;
create trigger sections_check_update before update on public.sections for each row execute function private.check_section_update();

-- fotos: el segundo nivel de carpeta es siempre el id de la ciudad (s/<ciudad>/<archivo>; las antiguas <usuario>/<ciudad>/<archivo>)
drop policy if exists "fotos_select_own" on storage.objects;
drop policy if exists "fotos_insert_own" on storage.objects;
drop policy if exists "fotos_delete_own" on storage.objects;
drop policy if exists "fotos_select" on storage.objects;
drop policy if exists "fotos_insert" on storage.objects;
drop policy if exists "fotos_delete" on storage.objects;
create policy "fotos_select" on storage.objects for select to authenticated using (bucket_id = 'fotos' and (private.section_perm((storage.foldername(name))[2],'ver') or (select private.is_admin())));
create policy "fotos_insert" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = 's' and private.section_perm((storage.foldername(name))[2],'cargar'));
create policy "fotos_delete" on storage.objects for delete to authenticated using (bucket_id = 'fotos' and (private.section_perm((storage.foldername(name))[2],'borrar') or (select private.is_admin())));

create or replace function public.soy_admin() returns boolean language sql stable security definer set search_path='' as $$ select private.is_admin(); $$;
create or replace function public.invitar_miembro(p_album uuid, p_email text, p_cargar boolean, p_editar boolean, p_borrar boolean) returns text language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
  if private.album_owner(p_album) is distinct from (select auth.uid()) then raise exception 'solo_el_dueno'; end if;
  select id into target from public.profiles where lower(email) = lower(trim(p_email));
  if target is null then return 'no_registrado'; end if;
  if target = (select auth.uid()) then return 'eres_tu'; end if;
  insert into public.album_members(album_id,user_id,puede_cargar,puede_editar,puede_borrar,invitado_por) values (p_album,target,p_cargar,p_editar,p_borrar,(select auth.uid()))
  on conflict (album_id,user_id) do update set puede_cargar=excluded.puede_cargar, puede_editar=excluded.puede_editar, puede_borrar=excluded.puede_borrar;
  return 'ok';
end $$;
create or replace function public.miembros_de(p_album uuid) returns table(user_id uuid, email text, nombre text, puede_cargar boolean, puede_editar boolean, puede_borrar boolean, estado text) language sql stable security definer set search_path='' as $$
  select m.user_id, p.email, p.nombre, m.puede_cargar, m.puede_editar, m.puede_borrar, m.estado from public.album_members m join public.profiles p on p.id = m.user_id
  where m.album_id = p_album and private.album_owner(p_album) = (select auth.uid()) order by m.created_at;
$$;
create or replace function public.mis_invitaciones() returns table(album_id uuid, album text, dueno text, puede_cargar boolean, puede_editar boolean, puede_borrar boolean, estado text) language sql stable security definer set search_path='' as $$
  select m.album_id, a.nombre, coalesce(nullif(p.nombre,''), p.email), m.puede_cargar, m.puede_editar, m.puede_borrar, m.estado
  from public.album_members m join public.albums a on a.id = m.album_id join public.profiles p on p.id = a.user_id where m.user_id = (select auth.uid()) order by m.created_at;
$$;
create or replace function public.responder_invitacion(p_album uuid, p_aceptar boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if p_aceptar then update public.album_members set estado = 'aceptada' where album_id = p_album and user_id = (select auth.uid());
  else delete from public.album_members where album_id = p_album and user_id = (select auth.uid()); end if;
end $$;
create or replace function public.admin_usuarios() returns table(id uuid, email text, nombre text, creado timestamptz, ultimo_acceso timestamptz, confirmado boolean, bloqueado boolean, es_admin boolean, paises int, ciudades int) language plpgsql stable security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'solo_admin'; end if;
  return query select u.id, u.email::text, coalesce(u.raw_user_meta_data->>'nombre',''), u.created_at, u.last_sign_in_at, u.email_confirmed_at is not null,
    coalesce(u.banned_until > now(), false), exists(select 1 from private.admins a where a.user_id = u.id),
    (select count(*)::int from public.albums b where b.user_id = u.id), (select count(*)::int from public.sections s where s.user_id = u.id)
  from auth.users u order by u.created_at;
end $$;
create or replace function public.admin_secciones(p_id uuid) returns setof uuid language plpgsql stable security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'solo_admin'; end if;
  return query select id from public.sections where user_id = p_id;
end $$;
create or replace function public.admin_editar_usuario(p_id uuid, p_nombre text) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'solo_admin'; end if;
  update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data,'{}'::jsonb) || jsonb_build_object('nombre', left(trim(p_nombre),60)) where id = p_id;
end $$;
create or replace function public.admin_bloquear(p_id uuid, p_bloquear boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'solo_admin'; end if;
  if p_id = (select auth.uid()) then raise exception 'no_a_ti_mismo'; end if;
  update auth.users set banned_until = case when p_bloquear then now() + interval '100 years' else null end where id = p_id;
  if p_bloquear then delete from auth.sessions where user_id = p_id; end if;
end $$;
create or replace function public.admin_hacer_admin(p_id uuid, p_admin boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'solo_admin'; end if;
  if p_admin then insert into private.admins(user_id) values (p_id) on conflict do nothing;
  else if p_id = (select auth.uid()) then raise exception 'no_a_ti_mismo'; end if; delete from private.admins where user_id = p_id; end if;
end $$;
create or replace function public.admin_borrar_usuario(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'solo_admin'; end if;
  if p_id = (select auth.uid()) then raise exception 'no_a_ti_mismo'; end if;
  delete from auth.sessions where user_id = p_id;
  delete from auth.users where id = p_id;
end $$;
revoke execute on function public.soy_admin(), public.invitar_miembro(uuid,text,boolean,boolean,boolean), public.miembros_de(uuid), public.mis_invitaciones(), public.responder_invitacion(uuid,boolean),
  public.admin_usuarios(), public.admin_secciones(uuid), public.admin_editar_usuario(uuid,text), public.admin_bloquear(uuid,boolean), public.admin_hacer_admin(uuid,boolean), public.admin_borrar_usuario(uuid) from public, anon;
grant execute on function public.soy_admin(), public.invitar_miembro(uuid,text,boolean,boolean,boolean), public.miembros_de(uuid), public.mis_invitaciones(), public.responder_invitacion(uuid,boolean),
  public.admin_usuarios(), public.admin_secciones(uuid), public.admin_editar_usuario(uuid,text), public.admin_bloquear(uuid,boolean), public.admin_hacer_admin(uuid,boolean), public.admin_borrar_usuario(uuid) to authenticated;

-- ===== gustos, itinerarios, viaje finalizado y lugares recomendados =====
alter table public.profiles add column if not exists prefs jsonb not null default '{}';
grant update (prefs, nombre) on public.profiles to authenticated;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

alter table public.sections add column if not exists itinerario jsonb;
alter table public.albums add column if not exists finalizado boolean not null default false,
  add column if not exists diapo_gastos boolean not null default false;

create or replace function private.check_section_update() returns trigger language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); m public.album_members; d record; a boolean := false; r boolean := false; c boolean := false;
begin
  new.user_id := old.user_id; new.album_id := old.album_id; new.id := old.id;
  if uid is null or uid = (select user_id from public.albums where id = old.album_id) then return new; end if;
  select * into m from public.album_members where album_id = old.album_id and user_id = uid and estado = 'aceptada';
  if not found then raise exception 'sin_permiso'; end if;
  select * into d from private.jdiff(old.lugares, new.lugares, 'id'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  select * into d from private.jdiff(old.hospedajes, new.hospedajes, 'id'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  select * into d from private.jdiff(old.gastos, new.gastos, 'id'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  select * into d from private.jdiff(old.fotos, new.fotos, 'path'); a := a or d.added; r := r or d.removed; c := c or d.changed;
  if (new.nombre, new.sub, new.foto, new.tasas, new.wiki, new.orden, new.itinerario)
     is distinct from (old.nombre, old.sub, old.foto, old.tasas, old.wiki, old.orden, old.itinerario) then c := true; end if;
  if a and not m.puede_cargar then raise exception 'sin_permiso_cargar'; end if;
  if c and not m.puede_editar then raise exception 'sin_permiso_editar'; end if;
  if r and not m.puede_borrar then raise exception 'sin_permiso_borrar'; end if;
  return new;
end $$;

create table if not exists public.recomendados (
  id uuid primary key default gen_random_uuid(),
  pais text not null,
  ciudad text not null,
  nombre text not null check (char_length(nombre) between 1 and 120),
  categoria text not null check (categoria in ('comida','cafe','museo','bar','discoteca','parque','atraccion','compras','hotel','hostal')),
  momentos text[] not null default '{}',
  descripcion text not null default '',
  costo_min numeric, costo_max numeric, moneda text not null default 'COP',
  direccion text not null default '',
  lat double precision, lng double precision,
  creado_por uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists recomendados_ciudad_idx on public.recomendados(pais, ciudad);
alter table public.recomendados enable row level security;
revoke all on public.recomendados from anon;
grant select, insert, update, delete on public.recomendados to authenticated;
drop policy if exists "reco_select" on public.recomendados;
drop policy if exists "reco_admin_insert" on public.recomendados;
drop policy if exists "reco_admin_update" on public.recomendados;
drop policy if exists "reco_admin_delete" on public.recomendados;
create policy "reco_select" on public.recomendados for select to authenticated using (true);
create policy "reco_admin_insert" on public.recomendados for insert to authenticated with check ((select private.is_admin()));
create policy "reco_admin_update" on public.recomendados for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "reco_admin_delete" on public.recomendados for delete to authenticated using ((select private.is_admin()));
