-- 003: cada persona puede borrar su propia cuenta desde la app.
-- Apple (regla 5.1.1 v) y Google Play exigen esta opción en apps que permiten crear cuenta.
-- La app llama primero con p_confirmar=false (solo comprueba), borra las fotos con la API de
-- Storage y luego llama con p_confirmar=true, que borra la cuenta; álbumes, ciudades,
-- invitaciones y perfil se van en cascada.
create or replace function public.borrar_mi_cuenta(p_confirmar boolean) returns void language plpgsql security definer set search_path='' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'sin_sesion'; end if;
  if private.is_admin() then raise exception 'es_admin'; end if;
  if not coalesce(p_confirmar,false) then return; end if; -- la app primero comprueba que puede borrar
  delete from auth.sessions where user_id = me;
  delete from auth.users where id = me;
end $$;
revoke execute on function public.borrar_mi_cuenta(boolean) from public, anon;
grant execute on function public.borrar_mi_cuenta(boolean) to authenticated;
