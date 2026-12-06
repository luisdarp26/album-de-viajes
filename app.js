{
const SB_URL='https://ophpilrrwuqaumswukfl.supabase.co',SB_KEY='sb_publishable_WVX4t-ABiZEuA_1lE5gQZg_0_zLrOOn';
const sb=window.supabase.createClient(SB_URL,SB_KEY);
const CUR=['COP','USD','EUR','ARS','BOB','BRL','CLP','PEN','PYG','UYU','VES','SRD','GYD','MXN','CRC','GTQ','DOP','CAD','GBP','CHF','JPY','CNY'];
const CATS=['Transporte','Hospedaje','Comida','Actividades','Compras','Otros'];
const TIPOS=['Hotel','Hostal','Apartamento','Casa de amigos','Camping','Otro'];
const MOTIFS={sol:'Sol',montanas:'Montañas',estrella:'Estrella',volcan:'Volcán',terrazas:'Terrazas',selva:'Selva',olas:'Mar'};
const PALETTES=[['#6cace4','#ffffff','#f6b40e'],['#d52b1e','#007934','#f9e300'],['#0039a6','#d52b1e','#ffffff'],['#009e49','#fcd116','#ce1126'],['#003893','#ce1126','#fcd116'],['#e05206','#0db02b','#ffffff'],['#000000','#dd0000','#ffce00']];
const T=window.PLANTILLAS;
const parse=txt=>txt.trim().split('\n').map(l=>{const[n,a,b,c,m]=l.split('|');return{nombre:n,c1:'#'+a,c2:'#'+(b||'ffffff'),c3:'#'+(c||'ffffff'),motivo:m||'sol'}});
const app=document.getElementById('app'),dlg=document.getElementById('dlg'),dlgForm=document.getElementById('dlgForm'),viewer=document.getElementById('viewer');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#555555';
const lum=c=>{const n=parseInt(hex(c).slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)};
const onC=c=>lum(c)>.45?'#1a1a1a':'#ffffff';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtD=s=>{if(!s)return'';const[y,m,d]=String(s).split('-').map(Number);if(!y)return esc(s);return new Date(y,m-1,d).toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric'})};
const money=(v,c)=>{try{return new Intl.NumberFormat('es-CO',{style:'currency',currency:c,maximumFractionDigits:['COP','CLP','PYG','JPY'].includes(c)?0:2}).format(v)}catch(e){return c+' '+Number(v).toLocaleString('es-CO')}};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

let user=null,albums=[],secs=[],loaded=false,err='',recovering=false;
const urls={},queues={};

/* ---------- motivos ---------- */
function motif(t){
  const a=hex(t.c1),b=hex(t.c2),c=hex(t.c3),w='#ffffff',m=t.motivo||'sol';
  const sky=`<rect width="400" height="240" fill="${a}"/>`;
  const sun=(x,y,r,col)=>`<g class="rays">${Array.from({length:16},(_,i)=>`<rect x="${x-2}" y="${y-r*1.9}" width="4" height="${r*.7}" rx="2" fill="${col}" transform="rotate(${i*22.5} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.35}" fill="#fff" opacity=".25"/>`;
  const hills=(col,y)=>`<path d="M0 ${y} Q100 ${y-30} 200 ${y} T400 ${y} V240 H0Z" fill="${col}"/>`;
  const star=(x,y,r,col)=>{let p='';for(let i=0;i<10;i++){const rr=i%2?r*.42:r,an=-Math.PI/2+i*Math.PI/5;p+=(i?'L':'M')+(x+rr*Math.cos(an)).toFixed(1)+' '+(y+rr*Math.sin(an)).toFixed(1)}return`<path d="${p}Z" fill="${col}"/>`};
  let s='';
  if(m==='sol')s=sky+`<rect y="80" width="400" height="80" fill="${b}" opacity=".9"/>`+sun(200,120,34,c);
  else if(m==='montanas')s=sky+sun(320,60,18,c)+`<path d="M-10 240 L110 70 L190 170 L260 90 L410 240Z" fill="${b}"/><path d="M110 70 L135 106 L118 100 L102 112 L88 102Z" fill="${w}"/><path d="M260 90 L290 128 L270 120 L252 132 L238 118Z" fill="${w}"/>`+hills(c,215);
  else if(m==='estrella')s=sky+`<rect width="140" height="120" fill="${b}"/>`+star(70,60,34,w)+`<path d="M0 240 L80 150 L130 190 L210 110 L290 180 L340 140 L400 190 V240Z" fill="${c}" opacity=".85"/><path d="M210 110 L230 132 L215 128 L200 136 L195 126Z" fill="${w}"/>`;
  else if(m==='volcan')s=sky+sun(90,70,22,c)+`<path d="M60 240 L180 90 L220 90 L340 240Z" fill="${b}"/><path d="M180 90 L220 90 L240 115 L222 110 L206 122 L190 110 L162 114Z" fill="${w}"/><rect y="200" width="400" height="6" fill="${c}"/><rect y="206" width="400" height="34" fill="${b}" opacity=".7"/>`;
  else if(m==='terrazas')s=sky+sun(330,55,18,c)+Array.from({length:6},(_,i)=>`<rect x="${40+i*24}" y="${110+i*22}" width="${320-i*48}" height="22" fill="${i%2?b:c}" opacity="${1-i*.06}"/>`).reverse().join('')+`<path d="M0 240 L60 130 L120 240Z M280 240 L350 120 L420 240Z" fill="${b}" opacity=".6"/>`;
  else if(m==='selva')s=sky+`<path d="M0 190 Q200 160 400 200 V240 H0Z" fill="${c}" opacity=".8"/>`+[[40,240,1],[110,250,.8],[300,250,.9],[370,240,1.1],[200,260,.7]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="-150" width="8" height="150" fill="${b}"/>${[-60,-25,20,55].map(r=>`<ellipse cx="0" cy="-150" rx="60" ry="14" fill="${b}" transform="rotate(${r} 0 -150) translate(40 0)"/>`).join('')}</g>`).join('')+star(200,70,20,c);
  else s=sky+sun(300,70,24,c)+[0,1,2,3].map(i=>`<path d="M0 ${150+i*24} Q50 ${135+i*24} 100 ${150+i*24} T200 ${150+i*24} T300 ${150+i*24} T400 ${150+i*24} V240 H0Z" fill="${i%2?b:w}" opacity="${.5+i*.12}"/>`).join('');
  return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Motivo de ${esc(t.nombre||'viaje')}">${s}</svg>`;
}
const stripe=t=>`<i style="background:${hex(t.c1)}"></i><i style="background:${hex(t.c2)}"></i><i style="background:${hex(t.c3)}"></i>`;
const theme=t=>{const r=document.documentElement.style;if(!t){['--c1','--c2','--c3','--on1'].forEach(k=>r.removeProperty(k));return}r.setProperty('--c1',hex(t.c1));r.setProperty('--c2',hex(t.c2));r.setProperty('--c3',hex(t.c3));r.setProperty('--on1',onC(t.c1))};

/* ---------- datos ---------- */
const getA=id=>albums.find(a=>a.id===id),getS=id=>secs.find(s=>s.id===id);
const clone=o=>JSON.parse(JSON.stringify(o));
const byOrden=(a,b)=>(a.orden||0)-(b.orden||0)||String(a.nombre).localeCompare(b.nombre,'es');
function showErr(m){err=m;banner();}
function banner(){document.getElementById('banner').innerHTML=err?`<div class="banner">${esc(err)} <button class="link" id="xErr" type="button">Cerrar</button></div>`:'';const x=document.getElementById('xErr');if(x)x.onclick=()=>{err='';banner()}}
async function loadAll(){
  const [a,s]=await Promise.all([sb.from('albums').select('*').order('orden'),sb.from('sections').select('*').order('orden')]);
  if(a.error||s.error){showErr('No se pudieron cargar tus álbumes. Revisa tu conexión y recarga la página.');return}
  albums=a.data;secs=s.data;loaded=true;render();
}
const SFIELDS=['nombre','sub','c1','c2','c3','motivo','orden','lugares','hospedajes','gastos','fotos','tasas'];
function saveSec(s){
  const i=secs.findIndex(x=>x.id===s.id);if(i>=0)secs[i]=s;render();
  const body={};SFIELDS.forEach(k=>body[k]=s[k]);body.updated_at=new Date().toISOString();
  queues[s.id]=(queues[s.id]||Promise.resolve()).then(async()=>{const{error}=await sb.from('sections').update(body).eq('id',s.id);if(error)showErr('No se pudo guardar el último cambio. Revisa tu conexión e inténtalo de nuevo.')});
  return queues[s.id];
}
async function saveAlbum(a){
  const i=albums.findIndex(x=>x.id===a.id);if(i>=0)albums[i]=a;render();
  const{error}=await sb.from('albums').update({nombre:a.nombre,sub:a.sub,c1:a.c1,c2:a.c2,c3:a.c3,motivo:a.motivo}).eq('id',a.id);
  if(error)showErr('No se pudo guardar el álbum.');
}
async function removePhotos(list){const paths=list.flatMap(s=>(s.fotos||[]).map(f=>f.path)).filter(Boolean);for(let i=0;i<paths.length;i+=100)await sb.storage.from('fotos').remove(paths.slice(i,i+100))}
async function deleteSec(s){secs=secs.filter(x=>x.id!==s.id);const{error}=await sb.from('sections').delete().eq('id',s.id);if(error)return showErr('No se pudo borrar.');removePhotos([s])}
async function deleteAlbum(a){const list=secs.filter(s=>s.album_id===a.id);albums=albums.filter(x=>x.id!==a.id);secs=secs.filter(s=>s.album_id!==a.id);const{error}=await sb.from('albums').delete().eq('id',a.id);if(error)return showErr('No se pudo borrar el álbum.');removePhotos(list)}
async function createAlbum(info,items){
  const{data,error}=await sb.from('albums').insert({nombre:info.nombre,sub:info.sub||'',tipo:info.tipo,c1:info.c1,c2:info.c2,c3:info.c3,motivo:info.motivo,orden:Math.max(0,...albums.map(a=>a.orden||0))+1}).select().single();
  if(error){showErr('No se pudo crear el álbum.');return}
  albums.push(data);
  if(items.length){const r=await sb.from('sections').insert(items.map((it,i)=>({album_id:data.id,nombre:it.nombre,sub:it.sub||'',c1:it.c1,c2:it.c2,c3:it.c3,motivo:it.motivo,orden:i+1}))).select();if(r.error)showErr('El álbum se creó, pero faltaron algunas páginas.');else secs.push(...r.data)}
  location.hash='a-'+data.id;render();
}
async function addSec(albumId,t){
  const{data,error}=await sb.from('sections').insert({album_id:albumId,nombre:t.nombre,sub:t.sub,c1:t.c1,c2:t.c2,c3:t.c3,motivo:t.motivo,orden:Math.max(0,...secs.filter(s=>s.album_id===albumId).map(s=>s.orden||0))+1}).select().single();
  if(error)return showErr('No se pudo agregar.');secs.push(data);location.hash='p-'+data.id;
}
async function sign(paths){
  const need=[...new Set(paths)].filter(p=>p&&!urls[p]);if(!need.length)return false;
  const{data}=await sb.storage.from('fotos').createSignedUrls(need,3600*6);let got=false;
  (data||[]).forEach(d=>{if(d.signedUrl&&d.path){urls[d.path]=d.signedUrl;got=true}});return got;
}
const img=p=>urls[p]?esc(urls[p]):'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/* ---------- vistas ---------- */
let pending=[];
function render(){
  if(recovering)return viewRecover();
  if(!user)return viewAuth();
  topbar();
  pending=[];
  const h=decodeURIComponent(location.hash.slice(1));let x;
  if(!loaded){app.innerHTML='<section class="band"><p class="note">Abriendo tus álbumes…</p></section>';return}
  if(h.startsWith('g-')&&(x=getS(h.slice(2))))viewGastos(x);
  else if(h.startsWith('p-')&&(x=getS(h.slice(2))))viewSec(x);
  else if(h.startsWith('a-')&&(x=getA(h.slice(2))))viewAlbum(x);
  else viewShelf();
  if(pending.length)sign(pending).then(got=>{if(got)render()});
}
function topbar(){
  const n=user.user_metadata?.nombre||user.email;
  document.getElementById('top').innerHTML=`<nav class="topbar"><a href="#inicio">Mis viajes</a><div class="who"><span>${esc(n)}</span><button type="button" id="out">Cerrar sesión</button></div></nav>`;
  document.getElementById('out').onclick=async()=>{await sb.auth.signOut();location.hash='';};
}
function viewAuth(){
  theme(null);document.getElementById('top').innerHTML='';
  const tab=viewAuth.tab||'entrar',msg=viewAuth.msg||'';
  app.innerHTML=`<section class="auth"><div class="art"><p class="hand" style="color:#e0b24a;margin:0">Álbum de viaje</p><h1>Guarda cada viaje en su propio álbum</h1><p style="color:#e5d6c6;max-width:46ch;margin:0">Crea álbumes por continente o por país. Si eliges Colombia, cada departamento tiene su página con sus colores, fotos, lugares, hospedajes y gastos.</p><div class="spin">${motif({c1:'#fcd116',c2:'#003893',c3:'#ce1126',motivo:'montanas',nombre:'Colombia'})}</div></div>
  <div class="panel"><form id="fA" novalidate><div class="tabs"><button type="button" data-tab="entrar" aria-pressed="${tab==='entrar'}">Entrar</button><button type="button" data-tab="registro" aria-pressed="${tab==='registro'}">Crear cuenta</button></div>
  <h2 style="margin:0">${tab==='registro'?'Crea tu cuenta':tab==='olvido'?'Recupera tu contraseña':'Bienvenido de nuevo'}</h2>
  ${tab==='registro'?'<label>Tu nombre<input name="nombre" autocomplete="name" required></label>':''}
  <label>Correo<input name="email" type="email" autocomplete="email" required></label>
  ${tab!=='olvido'?`<label>Contraseña<input name="pass" type="password" minlength="6" autocomplete="${tab==='registro'?'new-password':'current-password'}" required></label>`:''}
  ${msg}
  <button class="pri" type="submit" style="background:var(--cover);color:#fff;border:0">${tab==='registro'?'Crear cuenta':tab==='olvido'?'Enviar enlace':'Entrar'}</button>
  ${tab==='entrar'?'<button class="link" type="button" data-tab="olvido">¿Olvidaste tu contraseña?</button>':''}${tab==='olvido'?'<button class="link" type="button" data-tab="entrar">Volver</button>':''}</form></div></section>`;
  app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{viewAuth.tab=b.dataset.tab;viewAuth.msg='';render()});
  document.getElementById('fA').onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),btn=f.querySelector('[type=submit]');
    if(!f.checkValidity()){viewAuth.msg='<div class="bad">Revisa los datos: correo válido y contraseña de al menos 6 caracteres.</div>';return render()}
    btn.disabled=true;btn.textContent='Un momento…';let r;const redirect=location.origin+location.pathname;
    if(tab==='registro')r=await sb.auth.signUp({email:v.email,password:v.pass,options:{data:{nombre:v.nombre.slice(0,60)},emailRedirectTo:redirect}});
    else if(tab==='olvido')r=await sb.auth.resetPasswordForEmail(v.email,{redirectTo:redirect});
    else r=await sb.auth.signInWithPassword({email:v.email,password:v.pass});
    if(r.error){const m=r.error.message||'';viewAuth.msg=`<div class="bad">${/Invalid login/i.test(m)?'Correo o contraseña incorrectos.':/not confirmed/i.test(m)?'Primero confirma tu correo con el enlace que te enviamos.':/already registered/i.test(m)?'Ese correo ya tiene cuenta. Entra con tu contraseña.':/rate limit/i.test(m)?'Se enviaron demasiados correos. Espera unos minutos e inténtalo de nuevo.':'No se pudo completar: '+esc(m)}</div>`;return render()}
    if(tab==='registro'&&!r.data.session){viewAuth.tab='entrar';viewAuth.msg='<div class="ok">Te enviamos un correo para confirmar tu cuenta. Ábrelo y luego entra aquí.</div>';return render()}
    if(tab==='olvido'){viewAuth.msg='<div class="ok">Si ese correo tiene cuenta, te llegará un enlace para cambiar la contraseña.</div>';return render()}
  };
}
function viewRecover(){
  app.innerHTML=`<section class="band"><div class="wrap" style="max-width:460px"><h2>Nueva contraseña</h2><form id="fR" class="box"><label>Contraseña nueva<input name="pass" type="password" minlength="6" required autocomplete="new-password"></label><button class="pri" type="submit">Guardar</button></form></div></section>`;
  document.getElementById('fR').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.updateUser({password:new FormData(e.target).get('pass')});if(error)return showErr('No se pudo cambiar la contraseña.');recovering=false;render()};
}
function viewShelf(){
  theme(null);document.title='Mis viajes';
  const n=(user.user_metadata?.nombre||'').split(' ')[0];
  app.innerHTML=`<section class="band cover"><div class="wrap"><div><p class="hand" style="color:#e0b24a;margin:0 0 6px">Mi biblioteca de viajes</p><h1>${n?'Los álbumes de '+esc(n):'Mis álbumes'}</h1><p>Un álbum por continente, por país o como quieras. Dentro de cada uno, una página por país o departamento.</p><div class="stamp"><span>${albums.length} ${albums.length===1?'álbum':'álbumes'}</span><span>${secs.length} páginas</span><span>${secs.reduce((a,s)=>a+(s.fotos||[]).length,0)} fotos</span></div></div><div class="spin">${motif({c1:'#5a3826',c2:'#8a5a3b',c3:'#e0b24a',motivo:'montanas',nombre:'Viajes'})}</div></div></section>
  <section class="band"><div class="wrap">${albums.length?'':'<p class="note" style="margin-top:0">Empieza creando tu primer álbum: elige un continente o un país.</p>'}<div class="cards">${[...albums].sort(byOrden).map((a,i)=>{const ss=secs.filter(s=>s.album_id===a.id),f=ss.flatMap(s=>s.fotos||[])[0];if(f)pending.push(f.path);return`<a class="pc" href="#a-${esc(a.id)}" style="--r:${[-1.4,1.1,-.7,1.3][i%4]}deg"><span class="tape"></span><div class="ph">${f?`<img src="${img(f.path)}" alt="">`:motif(a)}</div><div class="stripe">${stripe(a)}</div><h3>${esc(a.nombre)}</h3><div class="meta">${esc(a.sub)}${a.sub?' · ':''}${ss.length} ${a.tipo==='pais'?'regiones':'países'}</div></a>`}).join('')}<button class="pc add" id="addA" type="button"><span><b>+</b><br>Nuevo álbum</span></button></div></div></section>`;
  document.getElementById('addA').onclick=albumDialog;
}
function viewAlbum(a){
  theme(a);document.title=a.nombre+' · Mis viajes';
  const ss=secs.filter(s=>s.album_id===a.id).sort(byOrden),word=a.tipo==='pais'?'departamento o región':'país';
  const g=ss.flatMap(s=>(s.gastos||[]).map(x=>x.monto*(x.moneda==='COP'?1:Number((s.tasas||{})[x.moneda])||0))).reduce((p,v)=>p+v,0);
  app.innerHTML=`<section class="band hero"><div class="wrap"><div><a class="back" href="#inicio">← Mis álbumes</a><h1>${esc(a.nombre)}</h1><p class="sub">${esc(a.sub||'Mi álbum de viaje')} · ${ss.length} páginas${g?' · '+money(g,'COP')+' en gastos':''}</p><div class="actions"><button class="ghost" id="editA" type="button">Editar álbum</button></div></div><div class="spin">${motif(a)}</div></div><div class="flagbar">${stripe(a)}</div></section>
  <section class="band"><div class="wrap"><div class="cards">${ss.map((c,i)=>{const f=(c.fotos||[])[0];if(f)pending.push(f.path);return`<a class="pc" href="#p-${esc(c.id)}" style="--r:${[-1.6,1.2,-.8,1.5,-1.2,.9][i%6]}deg"><span class="tape"></span><div class="ph">${f?`<img src="${img(f.path)}" alt="${esc(f.cap||c.nombre)}">`:motif(c)}</div><div class="stripe">${stripe(c)}</div><h3>${esc(c.nombre)}</h3><div class="meta">${esc(c.sub)}${c.sub?' · ':''}${(c.lugares||[]).length} lugares · ${(c.hospedajes||[]).length} hospedajes</div></a>`}).join('')}<button class="pc add" id="addC" type="button"><span><b>+</b><br>Agregar ${word}</span></button></div></div></section>`;
  document.getElementById('addC').onclick=()=>secDialog(null,a);
  document.getElementById('editA').onclick=()=>secDialog(a,null,true);
}
let editing={};
function viewSec(c){
  theme(c);document.title=c.nombre+' · Mis viajes';
  const a=getA(c.album_id),ed=editing[c.id]||{},fotos=c.fotos||[],lug=c.lugares||[],hos=c.hospedajes||[];
  fotos.forEach(f=>pending.push(f.path));
  const L=ed.lugar?lug.find(x=>x.id===ed.lugar):null,H=ed.hosp?hos.find(x=>x.id===ed.hosp):null;
  app.innerHTML=`<section class="band hero"><div class="wrap"><div><a class="back" href="#a-${esc(c.album_id)}">← ${esc(a?.nombre||'Álbum')}</a><h1>${esc(c.nombre)}</h1><p class="sub">${esc(c.sub||'Mi viaje')}</p><div class="actions"><a class="btn" style="background:var(--c3);color:${onC(c.c3)};border:0" href="#g-${esc(c.id)}">Ver gastos</a><button class="ghost" id="editC" type="button">Editar página</button></div></div><div class="spin">${motif(c)}</div></div><div class="flagbar">${stripe(c)}</div></section>
  <section class="band"><div class="wrap"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><h2 style="margin:0">Fotos</h2><label class="btn pri" style="color:var(--on1)">Subir fotos<input id="up" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden></label></div><p class="note" id="upMsg">Toca el texto bajo cada foto para escribirle una nota.</p>
  ${fotos.length?`<div class="photos">${fotos.map((f,i)=>`<figure class="pol" style="--r:${[-1.5,1,-.6,1.4][i%4]}deg;margin:0"><img src="${img(f.path)}" alt="${esc(f.cap||'Foto')}" data-view="${i}"><button class="x" type="button" data-delf="${i}" aria-label="Quitar foto">✕</button><input value="${esc(f.cap)}" placeholder="Escribe una nota…" data-cap="${i}" aria-label="Nota de la foto"></figure>`).join('')}</div>`:`<div class="empty" style="margin-top:14px">Aún no hay fotos de ${esc(c.nombre)}.</div>`}</div></section>
  <section class="band sec"><div class="wrap cols">
   <div><h2>Lugares que visité</h2>
    <form class="box" id="fL"><div class="grid-f"><label>Lugar<input name="nombre" required maxlength="120" value="${esc(L?.nombre)}" placeholder="Ej. Salar de Uyuni"></label><label>Ciudad o zona<input name="ciudad" maxlength="80" value="${esc(L?.ciudad)}"></label><label>Fecha<input type="date" name="fecha" value="${esc(L?.fecha)}"></label></div><label>Notas<textarea name="nota" maxlength="2000" placeholder="Qué hice, qué me gustó…">${esc(L?.nota)}</textarea></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pri" type="submit">${L?'Guardar cambios':'Agregar lugar'}</button>${L?'<button type="button" data-cancel>Cancelar</button>':''}</div></form>
    <div class="list">${lug.length?[...lug].sort((x,y)=>(x.fecha||'').localeCompare(y.fecha||'')).map(x=>`<div class="item"><div class="top"><div><b>${esc(x.nombre)}</b><div class="note">${esc(x.ciudad)}${x.ciudad&&x.fecha?' · ':''}${fmtD(x.fecha)}</div></div><div class="acts"><button class="mini" data-el="${esc(x.id)}" type="button">Editar</button><button class="mini" data-dl="${esc(x.id)}" type="button">Borrar</button></div></div>${x.nota?`<p class="hand" style="margin:8px 0 0">${esc(x.nota)}</p>`:''}</div>`).join(''):'<div class="empty">Agrega el primer lugar que visitaste.</div>'}</div>
   </div>
   <div><h2>Dónde me hospedé</h2>
    <form class="box" id="fH"><div class="grid-f"><label>Nombre<input name="nombre" required maxlength="120" value="${esc(H?.nombre)}" placeholder="Ej. Hostal Las Piedras"></label><label>Tipo<select name="tipo">${TIPOS.map(t=>`<option${(H?.tipo||'Hotel')===t?' selected':''}>${t}</option>`).join('')}</select></label><label>Ciudad<input name="ciudad" maxlength="80" value="${esc(H?.ciudad)}"></label><label>Llegada<input type="date" name="desde" value="${esc(H?.desde)}"></label><label>Salida<input type="date" name="hasta" value="${esc(H?.hasta)}"></label><label>Calificación<select name="cal">${[5,4,3,2,1].map(n=>`<option value="${n}"${(H?.cal||5)==n?' selected':''}>${'★'.repeat(n)}</option>`).join('')}</select></label></div><label>Notas<textarea name="nota" maxlength="2000" placeholder="Ubicación, lo bueno y lo malo…">${esc(H?.nota)}</textarea></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pri" type="submit">${H?'Guardar cambios':'Agregar hospedaje'}</button>${H?'<button type="button" data-cancel>Cancelar</button>':''}</div></form>
    <div class="list">${hos.length?[...hos].sort((x,y)=>(x.desde||'').localeCompare(y.desde||'')).map(x=>{const n=x.desde&&x.hasta?Math.round((new Date(x.hasta)-new Date(x.desde))/864e5):0;return`<div class="item"><div class="top"><div><b>${esc(x.nombre)}</b> <span class="stars" aria-label="${Number(x.cal)||0} de 5">${'★'.repeat(Number(x.cal)||0)}</span><div class="note">${esc(x.tipo)}${x.ciudad?' · '+esc(x.ciudad):''}${x.desde?' · '+fmtD(x.desde):''}${x.hasta?' al '+fmtD(x.hasta):''}${n>0?` · ${n} ${n===1?'noche':'noches'}`:''}</div></div><div class="acts"><button class="mini" data-eh="${esc(x.id)}" type="button">Editar</button><button class="mini" data-dh="${esc(x.id)}" type="button">Borrar</button></div></div>${x.nota?`<p class="hand" style="margin:8px 0 0">${esc(x.nota)}</p>`:''}</div>`}).join(''):'<div class="empty">Agrega dónde te quedaste.</div>'}</div>
   </div></div></section>`;
  const fd=f=>Object.fromEntries(new FormData(f));
  document.getElementById('editC').onclick=()=>secDialog(c);
  document.getElementById('fL').onsubmit=e=>{e.preventDefault();const d=clone(c),v=fd(e.target);d.lugares=d.lugares||[];if(L)Object.assign(d.lugares.find(x=>x.id===L.id),v);else d.lugares.push({id:uid(),...v});editing[c.id]={};saveSec(d)};
  document.getElementById('fH').onsubmit=e=>{e.preventDefault();const d=clone(c),v=fd(e.target);v.cal=Number(v.cal);d.hospedajes=d.hospedajes||[];if(H)Object.assign(d.hospedajes.find(x=>x.id===H.id),v);else d.hospedajes.push({id:uid(),...v});editing[c.id]={};saveSec(d)};
  app.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{editing[c.id]={};render()});
  app.querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{editing[c.id]={lugar:b.dataset.el};render();document.getElementById('fL').scrollIntoView({block:'center'})});
  app.querySelectorAll('[data-eh]').forEach(b=>b.onclick=()=>{editing[c.id]={hosp:b.dataset.eh};render();document.getElementById('fH').scrollIntoView({block:'center'})});
  app.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>confirmDlg('¿Borrar este lugar?',()=>{const d=clone(c);d.lugares=d.lugares.filter(x=>x.id!==b.dataset.dl);saveSec(d)}));
  app.querySelectorAll('[data-dh]').forEach(b=>b.onclick=()=>confirmDlg('¿Borrar este hospedaje?',()=>{const d=clone(c);d.hospedajes=d.hospedajes.filter(x=>x.id!==b.dataset.dh);saveSec(d)}));
  app.querySelectorAll('[data-cap]').forEach(inp=>inp.onchange=()=>{const d=clone(c);d.fotos[inp.dataset.cap].cap=inp.value.slice(0,140);saveSec(d)});
  app.querySelectorAll('[data-view]').forEach(im=>im.onclick=()=>{const f=fotos[im.dataset.view];viewer.querySelector('img').src=urls[f.path]||'';viewer.querySelector('p').textContent=f.cap||'';viewer.showModal()});
  app.querySelectorAll('[data-delf]').forEach(b=>b.onclick=()=>confirmDlg('¿Quitar esta foto del álbum?',async()=>{const d=clone(c),[f]=d.fotos.splice(b.dataset.delf,1);await saveSec(d);sb.storage.from('fotos').remove([f.path])}));
  document.getElementById('up').onchange=e=>upload(c.id,[...e.target.files]);
}
async function shrink(file){
  try{const bm=await createImageBitmap(file),k=Math.min(1,1800/Math.max(bm.width,bm.height));if(k===1&&file.size<1.5e6)return file;const cv=document.createElement('canvas');cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);return await new Promise(r=>cv.toBlob(b=>r(b||file),'image/jpeg',.85))}catch(e){return file}
}
async function upload(id,files){
  for(const [i,f] of files.entries()){
    const msg=document.getElementById('upMsg');if(msg)msg.textContent=`Subiendo foto ${i+1} de ${files.length}…`;
    const b=await shrink(f),ext=b.type==='image/png'?'png':b.type==='image/webp'?'webp':b.type==='image/gif'?'gif':'jpg';
    const path=`${user.id}/${id}/${crypto.randomUUID()}.${ext}`;
    const{error}=await sb.storage.from('fotos').upload(path,b,{contentType:b.type||'image/jpeg'});
    if(error){showErr('Una foto no se pudo subir. Usa JPG, PNG o WebP de menos de 10 MB.');continue}
    const d=clone(getS(id));d.fotos=[...(d.fotos||[]),{path,cap:''}];await saveSec(d);
  }
}
function viewGastos(c){
  theme(c);document.title='Gastos · '+c.nombre;
  const last=ls.get('viajes-moneda','COP'),tasas=c.tasas||{},g=[...(c.gastos||[])].sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));
  const byCur={};g.forEach(x=>byCur[x.moneda]=(byCur[x.moneda]||0)+Number(x.monto||0));
  const rate=m=>m==='COP'?1:Number(tasas[m])||0;
  const missing=Object.keys(byCur).filter(m=>!rate(m));
  const cop=Object.entries(byCur).reduce((a,[m,v])=>a+v*rate(m),0);
  const byCat={};g.forEach(x=>{const r=rate(x.moneda);if(r)byCat[x.cat]=(byCat[x.cat]||0)+x.monto*r});
  const maxC=Math.max(1,...Object.values(byCat)),days=new Set(g.map(x=>x.fecha).filter(Boolean)).size;
  app.innerHTML=`<section class="band hero" style="padding-bottom:40px"><div class="wrap"><div><a class="back" href="#p-${esc(c.id)}">← Volver a ${esc(c.nombre)}</a><h1>Gastos en ${esc(c.nombre)}</h1><p class="sub">${g.length?`${g.length} ${g.length===1?'gasto anotado':'gastos anotados'}`:'Anota cada gasto a mano, en la moneda en que pagaste.'}</p></div><div class="spin" style="max-width:340px;justify-self:end;width:100%">${motif(c)}</div></div><div class="flagbar">${stripe(c)}</div></section>
  <section class="band"><div class="wrap">
   <div class="kpis"><div class="kpi"><div class="note">Total en pesos colombianos</div><div class="v">${money(cop,'COP')}</div><div class="note">${missing.length?`Falta la tasa de ${missing.map(esc).join(', ')}`:days?`${money(cop/days,'COP')} por día con gastos`:'Sin gastos todavía'}</div></div>
   ${Object.entries(byCur).map(([m,v])=>`<div class="kpi"><div class="note">Pagado en ${esc(m)}</div><div class="v">${money(v,m)}</div>${m!=='COP'&&rate(m)?`<div class="note">≈ ${money(v*rate(m),'COP')}</div>`:''}</div>`).join('')}</div>
   ${Object.keys(byCat).length?`<h3 style="margin:26px 0 4px;font-size:20px">Por categoría (en COP)</h3><div class="bars">${CATS.filter(k=>byCat[k]).map(k=>`<div class="bar"><span>${k}</span><span class="t"><i style="width:${(byCat[k]/maxC*100).toFixed(1)}%"></i></span><span class="n">${money(byCat[k],'COP')}</span></div>`).join('')}</div>`:''}
   <form class="box" id="fG" style="margin-top:28px"><h3 style="font-size:20px">Nuevo gasto</h3><div class="grid-f"><label>Fecha<input type="date" name="fecha" value="${today()}"></label><label>Concepto<input name="concepto" required maxlength="120" placeholder="Ej. Bus a Copacabana"></label><label>Categoría<select name="cat">${CATS.map(k=>`<option>${k}</option>`).join('')}</select></label><label>Monto<input name="monto" type="number" min="0" step="any" inputmode="decimal" required></label><label>Moneda<select name="moneda">${CUR.map(m=>`<option${m===last?' selected':''}>${m}</option>`).join('')}</select></label><button class="pri" type="submit">Agregar gasto</button></div></form>
   ${Object.keys(byCur).some(m=>m!=='COP')?`<form class="box" id="fT"><h3 style="font-size:20px">Tasas de cambio a COP</h3><p class="note" style="margin:0">Cuántos pesos colombianos valió 1 unidad de cada moneda en tu viaje.</p><div class="grid-f">${Object.keys(byCur).filter(m=>m!=='COP').map(m=>`<label>1 ${esc(m)} =<input name="${esc(m)}" type="number" min="0" step="any" inputmode="decimal" value="${esc(tasas[m]??'')}" placeholder="COP"></label>`).join('')}<button type="submit">Guardar tasas</button></div></form>`:''}
   <h2 style="margin-top:32px">Detalle</h2>
   ${g.length?`<table class="stack"><thead><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th class="num">Monto</th><th></th></tr></thead><tbody>${g.map(x=>`<tr><td>${fmtD(x.fecha)}</td><td>${esc(x.concepto)}</td><td>${esc(x.cat)}</td><td class="num">${money(x.monto,x.moneda)}</td><td><button class="mini" data-dg="${esc(x.id)}" type="button">Borrar</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Todavía no hay gastos.</div>'}
  </div></section>`;
  document.getElementById('fG').onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));v.monto=Number(v.monto);if(!(v.monto>=0))return;if(!CUR.includes(v.moneda))v.moneda='COP';ls.set('viajes-moneda',v.moneda);const d=clone(c);d.gastos=[...(d.gastos||[]),{id:uid(),...v}];saveSec(d)};
  const fT=document.getElementById('fT');if(fT)fT.onsubmit=e=>{e.preventDefault();const d=clone(c);d.tasas=d.tasas||{};for(const[k,v]of new FormData(fT))if(CUR.includes(k))d.tasas[k]=v===''?null:Number(v);saveSec(d)};
  app.querySelectorAll('[data-dg]').forEach(b=>b.onclick=()=>confirmDlg('¿Borrar este gasto?',()=>{const d=clone(c);d.gastos=d.gastos.filter(x=>x.id!==b.dataset.dg);saveSec(d)}));
}

/* ---------- diálogos ---------- */
function confirmDlg(q,yes,label){
  dlgForm.onsubmit=null;dlgForm.oninput=null;
  dlgForm.innerHTML=`<h3 style="font-size:22px">${esc(q)}</h3><div class="row"><button value="no">Cancelar</button><button class="pri" value="si">${label||'Sí, borrar'}</button></div>`;
  dlg.onclose=()=>{if(dlg.returnValue==='si')yes()};dlg.returnValue='';dlg.showModal();
}
// editar página (c), agregar página a un álbum (album), o editar el álbum (isAlbum)
function secDialog(c,album,isAlbum){
  const t=c?{...c}:{nombre:'',sub:'',c1:PALETTES[0][0],c2:PALETTES[0][1],c3:PALETTES[0][2],motivo:'sol'};
  dlgForm.onsubmit=null;
  const what=isAlbum?'álbum':'página';
  dlgForm.innerHTML=`<h3 style="font-size:24px">${c?'Editar '+what:'Agregar '+(album.tipo==='pais'?'departamento o región':'país')}</h3>
   <label>Nombre<input name="nombre" required maxlength="80" value="${esc(t.nombre)}"></label>
   <label>Subtítulo<input name="sub" maxlength="120" value="${esc(t.sub)}" placeholder="Ej. Viaje de 2027"></label>
   <div id="prev" style="border-radius:10px;overflow:hidden;aspect-ratio:5/3"></div>
   <div><span class="note">Colores sugeridos</span><div class="swatches">${PALETTES.map((p,i)=>`<button type="button" data-pal="${i}" aria-label="Paleta ${i+1}" style="background:linear-gradient(${p[0]} 0 50%,${p[1]} 50% 75%,${p[2]} 75%)"></button>`).join('')}</div></div>
   <div class="grid-f"><label>Principal<input type="color" name="c1" value="${hex(t.c1)}"></label><label>Secundario<input type="color" name="c2" value="${hex(t.c2)}"></label><label>Acento<input type="color" name="c3" value="${hex(t.c3)}"></label><label>Motivo<select name="motivo">${Object.entries(MOTIFS).map(([k,v])=>`<option value="${k}"${t.motivo===k?' selected':''}>${v}</option>`).join('')}</select></label></div>
   <div class="row">${c?`<button type="button" id="delC" style="margin-right:auto">Borrar ${what}</button>`:''}<button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok">${c?'Guardar':'Agregar'}</button></div>`;
  const draw=()=>{dlgForm.querySelector('#prev').innerHTML=motif(t)};draw();
  dlgForm.oninput=e=>{const n=e.target.name;if(n)t[n]=e.target.value;if(['c1','c2','c3','motivo'].includes(n))draw()};
  dlgForm.querySelectorAll('[data-pal]').forEach(b=>b.onclick=()=>{[t.c1,t.c2,t.c3]=PALETTES[b.dataset.pal];['c1','c2','c3'].forEach(k=>dlgForm.elements[k].value=t[k]);draw()});
  const del=dlgForm.querySelector('#delC');
  if(del)del.onclick=()=>{dlg.onclose=null;dlg.close();setTimeout(()=>confirmDlg(isAlbum?`¿Borrar el álbum ${c.nombre} con todas sus páginas, fotos y gastos?`:`¿Borrar ${c.nombre} con sus lugares, hospedajes, fotos y gastos?`,async()=>{const back=isAlbum?'inicio':'a-'+c.album_id;await (isAlbum?deleteAlbum(c):deleteSec(c));location.hash=back;render()}),0)};
  dlg.onclose=()=>{if(dlg.returnValue!=='ok'||!t.nombre.trim())return;const v={nombre:t.nombre.trim().slice(0,80),sub:t.sub.trim().slice(0,120),c1:hex(t.c1),c2:hex(t.c2),c3:hex(t.c3),motivo:MOTIFS[t.motivo]?t.motivo:'sol'};
    if(isAlbum)saveAlbum({...c,...v});else if(c)saveSec({...clone(c),...v});else addSec(album.id,v)};
  dlg.returnValue='';dlg.showModal();
}
function albumDialog(){
  const st={tipo:'continente',cont:Object.keys(T.continentes)[0],pais:'Colombia',otro:''};
  const draw=()=>{
    const list=st.tipo==='continente'?parse(T.continentes[st.cont]):st.tipo==='pais'&&T.paises[st.pais]?parse(T.paises[st.pais].lista):[];
    dlgForm.innerHTML=`<h3 style="font-size:24px">Nuevo álbum</h3>
     <div class="seg" role="group" aria-label="Tipo de álbum">${[['continente','Continente'],['pais','Un país'],['libre','En blanco']].map(([k,l])=>`<button type="button" data-t="${k}" aria-pressed="${st.tipo===k}">${l}</button>`).join('')}</div>
     ${st.tipo==='continente'?`<label>Continente<select id="sCont">${Object.keys(T.continentes).map(k=>`<option${k===st.cont?' selected':''}>${k}</option>`).join('')}</select></label><div><div style="display:flex;justify-content:space-between;align-items:center"><span class="note">Países que tendrá el álbum</span><button type="button" class="link" id="none">Invertir selección</button></div><div class="picks">${list.map((x,i)=>`<label><input type="checkbox" name="pick" value="${i}" checked>${esc(x.nombre)}</label>`).join('')}</div></div>`:''}
     ${st.tipo==='pais'?`<label>País<select id="sPais">${Object.keys(T.paises).map(k=>`<option${k===st.pais?' selected':''}>${k} (${T.paises[k].sub.toLowerCase()})</option>`).join('')}<option value="__otro"${st.pais==='__otro'?' selected':''}>Otro país (agrego las regiones yo)</option></select></label>${st.pais==='__otro'?`<label>Nombre del país<input name="otro" value="${esc(st.otro)}" required maxlength="80"></label>`:`<p class="note" style="margin:0">Se crearán ${list.length} páginas, una por departamento, cada una con sus colores. Puedes quitar las que no necesites.</p><div class="picks">${list.map((x,i)=>`<label><input type="checkbox" name="pick" value="${i}" checked>${esc(x.nombre)}</label>`).join('')}</div>`}`:''}
     ${st.tipo==='libre'?`<label>Nombre del álbum<input name="otro" value="${esc(st.otro)}" required maxlength="80" placeholder="Ej. Ruta del café"></label>`:''}
     <div class="row"><button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok" id="mk">Crear álbum</button></div>`;
    dlgForm.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{st.tipo=b.dataset.t;draw()});
    const sc=dlgForm.querySelector('#sCont');if(sc)sc.onchange=()=>{st.cont=sc.value;draw()};
    const sp=dlgForm.querySelector('#sPais');if(sp)sp.onchange=()=>{st.pais=sp.value==='__otro'?'__otro':sp.value.replace(/ \(.*$/,'');draw()};
    const nn=dlgForm.querySelector('#none');if(nn)nn.onclick=()=>dlgForm.querySelectorAll('[name=pick]').forEach(x=>x.checked=!x.checked);
    const o=dlgForm.querySelector('[name=otro]');if(o)o.oninput=()=>st.otro=o.value;
    dlgForm.onsubmit=e=>{e.preventDefault();const picks=[...dlgForm.querySelectorAll('[name=pick]:checked')].map(x=>list[x.value]);dlg.close('ok');
      if(st.tipo==='continente')createAlbum({nombre:st.cont,sub:'',tipo:'continente',c1:'#3b2418',c2:'#8a5a3b',c3:'#e0b24a',motivo:'montanas'},picks);
      else if(st.tipo==='pais'&&st.pais!=='__otro'){const p=T.paises[st.pais];createAlbum({nombre:st.pais,sub:p.sub,tipo:'pais',c1:'#'+p.colores[0],c2:'#'+p.colores[1],c3:'#'+p.colores[2],motivo:p.motivo},picks)}
      else if(st.otro.trim())createAlbum({nombre:st.otro.trim(),sub:'',tipo:st.tipo,c1:'#3b2418',c2:'#8a5a3b',c3:'#e0b24a',motivo:'sol'},[]);};
  };
  dlgForm.oninput=null;draw();dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}
viewer.onclick=()=>viewer.close();

/* ---------- arranque ---------- */
addEventListener('hashchange',()=>{scrollTo(0,0);render()});
sb.auth.onAuthStateChange((ev,session)=>{
  if(ev==='PASSWORD_RECOVERY')recovering=true;
  const nu=session?.user||null,changed=(nu?.id)!==(user?.id);user=nu;
  if(!user){albums=[];secs=[];loaded=false;render();return}
  if(changed){loaded=false;render();setTimeout(loadAll,0)}else render();
});
}
