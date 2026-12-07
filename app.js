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
const K=window.CATALOGO;
const REG={};// país -> {cont, c1,c2,c3,motivo}
for(const [cont,src] of Object.entries(K.continentes))parse(T.continentes[src]).forEach(p=>REG[p.nombre]={...p,cont});
const CAPS=Object.fromEntries(K.capitales.split(';').map(x=>x.split(':')));
const curated=pais=>{const t=K.ciudades[pais];if(!t)return[];return t.trim().split('\n').map(l=>{const[n,w,tema,tr,ae,d]=l.split('|');return{nombre:n,wiki:w||n,tema:tema||'',transporte:tr?tr.split(';').map(s=>s.trim()).filter(Boolean):[],aeropuertos:ae?ae.split(';').map(s=>s.trim()).filter(Boolean):[],dato:d||''}})};
const cityInfo=(pais,nombre,w)=>curated(pais).find(c=>c.nombre===nombre||(w&&c.wiki===w));
const suggestions=pais=>{const c=curated(pais);if(c.length)return c;const cap=CAPS[pais];return cap?[{nombre:cap.replace(/ \(.*\)$/,''),wiki:cap,tema:'',transporte:[],aeropuertos:[],dato:''}]:[]};

/* ---------- Wikipedia / Wikidata ---------- */
const WK='https://es.wikipedia.org';
const mem={};
const fileOf=src=>{try{const p=decodeURIComponent(new URL(src).pathname).split('/');const i=p.indexOf('thumb');return i>=0?p[i+3]:p[p.length-1]}catch(e){return''}};
const sized=(s,w)=>{if(!s?.thumbnail)return s?.originalimage?.source||'';const t=s.thumbnail.source,ow=s.originalimage?.width||0;if(ow&&ow<=w)return s.originalimage.source;return t.replace(/\/(\d+)px-/,'/'+w+'px-')};
async function wiki(title){
  if(!title)return null;const key='wk5:'+title;if(mem[key])return mem[key];
  const c=ls.get(key,null);if(c&&Date.now()-c.t<7*864e5)return mem[key]=c.v;
  mem[key]=(async()=>{try{const s=await fetch(WK+'/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_'))).then(r=>r.ok?r.json():null);if(!s||s.type==='disambiguation')return null;
    const mapa=/(map|mapa|locator|location|ubicaci|svg$)/i.test(s.originalimage?.source||'');const v={title:s.title,extract:s.extract||'',thumb:mapa?'':sized(s,500),big:mapa?'':sized(s,1280),file:s.originalimage&&!mapa?fileOf(s.originalimage.source):'',url:s.content_urls?.desktop?.page||'',qid:s.wikibase_item||'',lat:s.coordinates?.lat??null,lon:s.coordinates?.lon??null};ls.set(key,{t:Date.now(),v});return v}catch(e){return null}})();
  return mem[key];
}
async function wikiSearch(q){try{const j=await fetch(WK+'/w/api.php?action=query&list=search&format=json&origin=*&srlimit=6&srsearch='+encodeURIComponent(q)).then(r=>r.json());return j.query.search.map(s=>({title:s.title,snippet:s.snippet.replace(/<[^>]+>/g,'')}))}catch(e){return[]}}
async function wikidata(qid){
  if(!/^Q\d+$/.test(qid||''))return null;const key='wd2:'+qid;const c=ls.get(key,null);if(c&&Date.now()-c.t<14*864e5)return c.v;
  const q=`SELECT DISTINCT ?k ?xLabel ?iata ?v WHERE {
 { ?x wdt:P931 wd:${qid}; wdt:P31/wdt:P279* wd:Q1248784. FILTER NOT EXISTS{?x wdt:P576 ?d} OPTIONAL{?x wdt:P238 ?iata} BIND("air" AS ?k) }
 UNION { VALUES ?c {wd:Q5503 wd:Q2878855 wd:Q12162186 wd:Q1576693 wd:Q1268865 wd:Q1412403 wd:Q18199879} ?x wdt:P31 ?c; (wdt:P131|wdt:P276) wd:${qid}. FILTER NOT EXISTS{?x wdt:P576 ?d} BIND("tr" AS ?k) }
 UNION { wd:${qid} wdt:P571 ?v. BIND("fund" AS ?k) } UNION { wd:${qid} wdt:P2044 ?v. BIND("alt" AS ?k) } UNION { wd:${qid} wdt:P1082 ?v. BIND("pob" AS ?k) }
 SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". } } LIMIT 40`;
  try{const j=await fetch('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q),{headers:{Accept:'application/sparql-results+json'}}).then(r=>r.json());
    const v={air:[],tr:[],fund:null,alt:null,pob:null};
    for(const b of j.results.bindings){const k=b.k.value,l=b.xLabel?.value||'';
      if(k==='air'&&!/^Q\d+$/.test(l))v.air.push(l+(b.iata?` (${b.iata.value})`:''));
      else if(k==='tr'&&!/^Q\d+$/.test(l))v.tr.push(l);
      else if(k==='fund'&&!v.fund)v.fund=b.v.value;else if(k==='alt'&&v.alt==null)v.alt=Number(b.v.value);else if(k==='pob')v.pob=Math.max(v.pob||0,Number(b.v.value))}
    v.air=[...new Set(v.air)];v.tr=[...new Set(v.tr)];ls.set(key,{t:Date.now(),v});return v}catch(e){return null}
}
const autoDato=d=>{if(!d)return'';const y=d.fund?parseInt(String(d.fund).replace(/^\+/,'').slice(0,5)):NaN;
  if(d.alt>=2000)return`Está a unos ${Math.round(d.alt).toLocaleString('es-CO')} m sobre el nivel del mar.`;
  if(y&&y<1700)return`Fue fundada hace más de ${Math.floor((new Date().getFullYear()-y)/100)*100} años, en ${y}.`;
  if(d.pob>1e6)return`Tiene más de ${Math.floor(d.pob/1e6).toLocaleString('es-CO')} millones de habitantes.`;
  if(y)return`Su fundación data de ${y}.`;if(d.pob)return`Tiene unos ${Math.round(d.pob).toLocaleString('es-CO')} habitantes.`;return''};
const ambCache={};
function ambient(url){if(!url)return Promise.resolve(null);if(ambCache[url])return ambCache[url];const k='amb:'+url;const c=ls.get(k,null);if(c)return Promise.resolve(c);
  return ambCache[url]=new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{const cv=document.createElement('canvas');cv.width=cv.height=24;const x=cv.getContext('2d');x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){const s=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]);const w=1+s/32;r+=d[i]*w;g+=d[i+1]*w;b+=d[i+2]*w;n+=w}
    const f=v=>Math.round(v/n*.55).toString(16).padStart(2,'0'),lt=v=>Math.min(255,Math.round(v/n*1.25+40)).toString(16).padStart(2,'0');const out={c1:'#'+f(r)+f(g)+f(b),c3:'#'+lt(r)+lt(g)+lt(b)};ls.set(k,out);res(out)}catch(e){res(null)}};im.onerror=()=>res(null);im.src=url})}
const credit=w=>w?.file?`<a class="credit" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(w.file)}" target="_blank" rel="noopener">Foto: Wikimedia Commons · ${esc(w.title)}</a>`:'';
const photoTheme=async(url,fallback)=>{const a=await ambient(url);theme(a?{c1:a.c1,c2:a.c1,c3:a.c3}:fallback)};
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
  await Promise.all([loadShare(),loadPrefs()]);albums=a.data;secs=s.data;loaded=true;render();maybeAskPrefs();
}
const SFIELDS=['nombre','sub','c1','c2','c3','motivo','orden','lugares','hospedajes','gastos','fotos','tasas','foto','wiki','itinerario'];
function saveSec(s){
  const i=secs.findIndex(x=>x.id===s.id);if(i>=0)secs[i]=s;render();
  const body={};SFIELDS.forEach(k=>body[k]=s[k]);body.updated_at=new Date().toISOString();
  queues[s.id]=(queues[s.id]||Promise.resolve()).then(async()=>{const{error}=await sb.from('sections').update(body).eq('id',s.id);if(error){const m=error.message||'';showErr(/sin_permiso_cargar/.test(m)?'No tienes permiso para agregar información en este álbum.':/sin_permiso_editar/.test(m)?'No tienes permiso para editar en este álbum.':/sin_permiso_borrar/.test(m)?'No tienes permiso para borrar en este álbum.':/sin_permiso/.test(m)?'Ya no tienes acceso a este álbum.':'No se pudo guardar el último cambio. Revisa tu conexión e inténtalo de nuevo.');loadAll()}});
  return queues[s.id];
}
async function saveAlbum(a){
  const i=albums.findIndex(x=>x.id===a.id);if(i>=0)albums[i]=a;render();
  const{error}=await sb.from('albums').update({nombre:a.nombre,sub:a.sub,c1:a.c1,c2:a.c2,c3:a.c3,motivo:a.motivo,finalizado:!!a.finalizado,diapo_gastos:!!a.diapo_gastos}).eq('id',a.id);
  if(error)showErr('No se pudo guardar el álbum.');
}
async function removePhotos(list){const paths=list.flatMap(s=>[...(s.fotos||[]).map(f=>f.path),...(s.gastos||[]).map(g=>g.foto)]).filter(Boolean);for(let i=0;i<paths.length;i+=100)await sb.storage.from('fotos').remove(paths.slice(i,i+100))}
async function deleteSec(s){secs=secs.filter(x=>x.id!==s.id);const{error}=await sb.from('sections').delete().eq('id',s.id);if(error)return showErr('No se pudo borrar.');removePhotos([s])}
async function deleteAlbum(a){const list=secs.filter(s=>s.album_id===a.id);albums=albums.filter(x=>x.id!==a.id);secs=secs.filter(s=>s.album_id!==a.id);const{error}=await sb.from('albums').delete().eq('id',a.id);if(error)return showErr('No se pudo borrar el álbum.');removePhotos(list)}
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
  if(h==='admin')viewAdmin();
  else if(h.startsWith('g-')&&(x=getS(h.slice(2))))viewGastos(x);
  else if(h.startsWith('i-')&&(x=getS(h.slice(2))))viewItin(x);
  else if(h.startsWith('p-')&&(x=getS(h.slice(2))))viewSec(x);
  else if(h.startsWith('a-')&&(x=getA(h.slice(2))))(x.finalizado&&!editMode[x.id]?viewShow(x):viewAlbum(x));
  else viewShelf();
  if(pending.length)sign(pending).then(got=>{if(got)render()});
}
function topbar(){
  const n=user.user_metadata?.nombre||user.email;
  document.getElementById('top').innerHTML=`<nav class="topbar"><a href="#inicio">Mis viajes</a><div class="who"><button type="button" id="gustos">Mis gustos</button>${isAdmin?'<a href="#admin" style="font-size:14px;font-weight:600">Usuarios</a>':''}<button type="button" id="cuenta" title="Mi cuenta">${esc(n)}</button><button type="button" id="out">Cerrar sesión</button></div></nav>`;
  document.getElementById('gustos').onclick=()=>prefsDialog();document.getElementById('cuenta').onclick=()=>accountDialog();document.getElementById('out').onclick=async()=>{await sb.auth.signOut();location.hash='';};
}
function accountDialog(){
  dlgForm.onsubmit=null;dlgForm.oninput=null;dlgForm.onchange=null;dlg.onclose=null;
  const web=window.MOVIL?.web||'';
  dlgForm.innerHTML=`<h3 style="font-size:22px">Mi cuenta</h3><p class="note" style="margin:0">${esc(user.user_metadata?.nombre||'')}<br>${esc(user.email)}</p>
  <p class="note" style="margin:0"><a href="${web}privacidad.html" target="_blank" rel="noopener">Política de privacidad</a></p>
  <div class="row" style="justify-content:space-between"><button type="button" id="delMe" class="mini">Borrar mi cuenta</button><button class="pri" value="no">Cerrar</button></div>`;
  dlgForm.onsubmit=e=>{e.preventDefault();dlg.close()};
  dlgForm.querySelector('#delMe').onclick=()=>{dlg.close();setTimeout(()=>confirmDlg('¿Borrar tu cuenta? Se eliminan para siempre tus álbumes, ciudades, fotos, gastos y gustos. No se puede deshacer.',deleteMyAccount,'Sí, borrar mi cuenta'),0)};
  dlg.returnValue='';dlg.showModal();
}
async function deleteMyAccount(){
  if(isAdmin)return showErr('Eres administrador: no puedes borrar tu cuenta desde aquí.');
  const mine=albums.filter(a=>a.user_id===user.id).map(a=>a.id),list=secs.filter(s=>mine.includes(s.album_id));
  const pr=await sb.rpc('borrar_mi_cuenta',{p_confirmar:false});
  if(pr.error)return showErr(/es_admin/.test(pr.error.message||'')?'Eres administrador: no puedes borrar tu cuenta desde aquí.':'Por ahora no se pudo borrar la cuenta. Inténtalo más tarde.');
  await removePhotos(list);
  const{error}=await sb.rpc('borrar_mi_cuenta',{p_confirmar:true});
  if(error)return showErr('No se pudo borrar la cuenta. Inténtalo de nuevo o escríbenos.');
  await sb.auth.signOut({scope:'local'});location.hash='';viewAuth.tab='entrar';viewAuth.msg='<div class="ok">Tu cuenta y tus datos fueron borrados.</div>';render();
}
function viewAuth(){
  theme(null);document.getElementById('top').innerHTML='';
  const tab=viewAuth.tab||'entrar',msg=viewAuth.msg||'';
  app.innerHTML=`<section class="auth"><div class="art"><p class="hand" style="color:#e0b24a;margin:0">Álbum de viaje</p><h1>Guarda cada viaje en su propio álbum</h1><p style="color:#e5d6c6;max-width:46ch;margin:0">Elige los países que visitaste y, dentro de cada uno, sus ciudades: fotos, lugares, hospedajes, gastos e itinerarios en un solo lugar.</p><div class="spin">${motif({c1:'#fcd116',c2:'#003893',c3:'#ce1126',motivo:'montanas',nombre:'Colombia'})}</div></div>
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
    btn.disabled=true;btn.textContent='Un momento…';let r;const redirect=window.MOVIL?.web||location.origin+location.pathname;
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
async function createCountries(list){
  let last=null;
  for(const p of list){
    const ex=albums.find(a=>a.pais===p);if(ex){last=ex;continue}
    const r=REG[p]||{c1:'#3b2418',c2:'#8a5a3b',c3:'#e0b24a',motivo:'sol',cont:''};
    const{data,error}=await sb.from('albums').insert({nombre:p,pais:p,continente:r.cont,sub:r.cont,tipo:'pais',c1:r.c1,c2:r.c2,c3:r.c3,motivo:r.motivo,orden:Math.max(0,...albums.map(a=>a.orden||0))+1}).select().single();
    if(error){showErr('No se pudo crear el álbum de '+p+'.');continue}
    albums.push(data);last=data;
  }
  if(last){location.hash='a-'+last.id;render()}
}
async function addCities(a,items){
  let n=Math.max(0,...secs.filter(s=>s.album_id===a.id).map(s=>s.orden||0)),last=null;
  const rows=[];
  for(const it of items){const w=await wiki(it.tema||it.wiki)||await wiki(it.wiki);
    rows.push({album_id:a.id,nombre:it.nombre.slice(0,80),sub:a.pais||a.nombre,wiki:it.wiki,orden:++n,c1:a.c1,c2:a.c2,c3:a.c3,motivo:a.motivo,foto:w?{thumb:w.thumb,big:w.big,file:w.file,title:w.title}:null})}
  if(!rows.length)return;
  const r=await sb.from('sections').insert(rows).select();
  if(r.error)return showErr('No se pudieron crear los álbumes de ciudad.');
  secs.push(...r.data);last=r.data[r.data.length-1];
  location.hash=r.data.length===1?'p-'+last.id:'a-'+a.id;render();
}
const cardImg=(s)=>{const f=(s.fotos||[])[0];if(f){pending.push(f.path);return`<img src="${img(f.path)}" alt="">`}if(s.foto?.thumb&&/^https:\/\//.test(s.foto.thumb))return`<img src="${esc(s.foto.thumb)}" alt="" loading="lazy">`;return motif(s)};
function viewShelf(){
  theme(null);document.title='Mis viajes';
  const n=(user.user_metadata?.nombre||'').split(' ')[0];
  const groups={};for(const a of [...albums].sort(byOrden)){if(!own(a)&&memb[a.id]?.estado!=='aceptada')continue;const g=!own(a)?'Compartidos conmigo':a.tipo==='pais'?(a.continente||'Otros'):'Otros álbumes';(groups[g]=groups[g]||[]).push(a)}
  const order=['Compartidos conmigo',...Object.keys(K.continentes),'Otros','Otros álbumes'].filter(g=>groups[g]);
  app.innerHTML=invitesBanner()+`<section class="band cover"><div class="wrap"><div><p class="hand" style="color:#e0b24a;margin:0 0 6px">Mi biblioteca de viajes</p><h1>${n?'Los viajes de '+esc(n):'Mis viajes'}</h1><p>Un álbum por país y, dentro de cada uno, un álbum por ciudad con sus fotos, lugares, hospedajes y gastos.</p><div class="stamp"><span>${albums.length} ${albums.length===1?'país':'países'}</span><span>${secs.length} ciudades</span><span>${secs.reduce((a,s)=>a+(s.fotos||[]).length,0)} fotos</span></div><p style="margin-top:18px"><button class="acc" id="addA2" type="button" style="background:#e0b24a;color:#1a1a1a;border:0">Agregar países</button></p></div><div class="spin" id="coverPic">${motif({c1:'#5a3826',c2:'#8a5a3b',c3:'#e0b24a',motivo:'montanas',nombre:'Viajes'})}</div></div></section>
  ${order.map(g=>`<section class="band" style="padding-bottom:8px"><div class="wrap"><h2>${esc(g)}</h2><div class="cards">${groups[g].map((a,i)=>{const ss=secs.filter(s=>s.album_id===a.id);return`<a class="pc" href="#a-${esc(a.id)}" style="--r:${[-1.4,1.1,-.7,1.3][i%4]}deg"><span class="tape"></span><div class="ph" data-country="${esc(a.tipo==='pais'?a.pais:'')}">${ss.find(s=>(s.fotos||[]).length)?cardImg(ss.find(s=>(s.fotos||[]).length)):motif(a)}</div><h3 style="margin-top:12px">${esc(a.nombre)}</h3><div class="meta">${own(a)?'':'De '+esc(memb[a.id]?.dueno||'')+' · '}${ss.length} ${a.tipo==='pais'?(ss.length===1?'ciudad':'ciudades'):'páginas'}</div></a>`}).join('')}</div></div></section>`).join('')}
  <section class="band"><div class="wrap"><div class="cards"><button class="pc add" id="addA" type="button"><span><b>+</b><br>Agregar países</span></button></div>${albums.length?'':'<p class="note">Empieza eligiendo un continente o busca un país directamente.</p>'}</div></section>`;
  document.getElementById('addA').onclick=albumDialog;document.getElementById('addA2').onclick=albumDialog;bindInvites();
  app.querySelectorAll('[data-country]').forEach(async el=>{const p=el.dataset.country;if(!p||el.querySelector('img'))return;const w=await wiki((K.temas[p]||[])[0]||p);if(w?.thumb&&el.isConnected)el.innerHTML=`<img src="${esc(w.thumb)}" alt="${esc(w.title)}" loading="lazy">`});
  wiki('Machu Picchu').then(w=>{const el=document.getElementById('coverPic');if(w?.big&&el)el.innerHTML=`<img src="${esc(w.big)}" alt="Machu Picchu" style="width:100%;aspect-ratio:5/3;object-fit:cover;border:8px solid #fff;border-radius:6px;box-shadow:0 14px 34px rgba(0,0,0,.28);transform:rotate(1.5deg)">`});
}
function viewAlbum(a){
  if(a.tipo!=='pais')return viewLegacy(a);
  document.title=a.nombre+' · Mis viajes';theme(a);
  const ss=secs.filter(s=>s.album_id===a.id).sort(byOrden),temas=K.temas[a.pais]||[a.pais];
  const g=ss.flatMap(s=>(s.gastos||[]).map(x=>x.monto*(x.moneda==='COP'?1:Number((s.tasas||{})[x.moneda])||0))).reduce((p,v)=>p+v,0);
  app.innerHTML=`<section class="photohero" id="ph"><div class="phbg" id="phbg"></div><div class="wrap phin"><a class="back" href="#inicio">← Mis viajes</a><p class="hand" style="margin:0">${esc(a.continente||'')}</p><h1>${esc(a.nombre)}</h1><p class="sub" id="ctyDesc">${ss.length} ${ss.length===1?'ciudad':'ciudades'}${g?' · '+money(g,'COP')+' en gastos':''}</p><p class="sub" id="permTag" style="margin-top:-8px"></p><div class="actions"><button class="acc" id="addC" type="button">Agregar ciudades</button><button class="ghost" id="itA" type="button">Ármame un itinerario</button>${a.finalizado?'<button class="ghost" id="showA" type="button">Ver presentación</button><button class="ghost" id="finA" type="button">Reabrir viaje</button>':'<button class="ghost" id="finA" type="button">Viaje finalizado</button>'}<button class="ghost" id="shareA" type="button">Compartir</button><button class="ghost" id="delA" type="button">Borrar país</button></div>${a.finalizado?'<p class="sub" style="margin:12px 0 0">Viaje finalizado. Estás en modo edición; los cambios aparecen en la presentación.</p>':''}<div class="strip" id="strip"></div><div id="cred"></div></div></section>
  <section class="band"><div class="wrap"><p id="cdesc" class="lead"></p><h2>Mis ciudades</h2>${ss.length?'':'<p class="note">Agrega las ciudades que visitaste: cada una tendrá su propio álbum.</p>'}<div class="cards">${ss.map((c,i)=>`<a class="pc" href="#p-${esc(c.id)}" style="--r:${[-1.6,1.2,-.8,1.5,-1.2,.9][i%6]}deg"><span class="tape"></span><div class="ph">${cardImg(c)}</div><h3 style="margin-top:12px">${esc(c.nombre)}</h3><div class="meta">${(c.lugares||[]).length} lugares · ${(c.hospedajes||[]).length} hospedajes · ${(c.fotos||[]).length} fotos</div></a>`).join('')}<button class="pc add" id="addC2" type="button"><span><b>+</b><br>Agregar ciudad</span></button></div></div></section>
  <section class="band" style="padding-top:0"><div class="wrap"><div class="rhead"><h2 style="margin:0">Lugares recomendados en ${esc(a.pais)}</h2>${isAdmin?'<button class="pri" id="addR" type="button">Agregar lugar recomendado</button>':''}</div><div id="recoBox"><p class="note">Cargando recomendaciones…</p></div></div></section>`;
  document.getElementById('addC').onclick=document.getElementById('addC2').onclick=()=>cityDialog(a);document.getElementById('shareA').onclick=()=>shareDialog(a);
  document.getElementById('itA').onclick=()=>pickCityForItin(a,ss);
  document.getElementById('finA').onclick=()=>a.finalizado?reopenTrip(a):finishDialog(a);
  const sA=document.getElementById('showA');if(sA)sA.onclick=()=>{editMode[a.id]=false;render()};
  const aR=document.getElementById('addR');if(aR)aR.onclick=()=>recoDialog(a,null,'');
  fillReco(a,null);
  document.getElementById('delA').onclick=()=>confirmDlg(`¿Borrar ${a.nombre} con todas sus ciudades, fotos y gastos?`,async()=>{await deleteAlbum(a);location.hash='inicio';render()});
  applyPerms(a);
  (async()=>{const ws=(await Promise.all(temas.slice(0,4).map(wiki))).filter(w=>w&&w.big);if(!ws.length||!document.getElementById('phbg'))return;
    let i=0;const bg=document.getElementById('phbg'),cr=document.getElementById('cred'),sp=document.getElementById('strip');const show=()=>{if(!bg.isConnected)return clearInterval(tm);const w=ws[i%ws.length];bg.style.backgroundImage=`url("${w.big.replace(/"/g,'%22')}")`;cr.innerHTML=credit(w);sp.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i%ws.length))};
    sp.innerHTML=ws.map((w,j)=>`<button type="button" data-i="${j}" aria-label="${esc(w.title)}"><img src="${esc(w.thumb)}" alt=""><span>${esc(w.title)}</span></button>`).join('');
    sp.querySelectorAll('button').forEach(b=>b.onclick=()=>{i=+b.dataset.i;show()});
    let tm=0;show();photoTheme(ws[0].thumb,a);tm=matchMedia('(prefers-reduced-motion: reduce)').matches?0:setInterval(()=>{i++;show()},7000);
    const d=await wiki(a.pais);const el=document.getElementById('cdesc');if(d&&el)el.textContent=d.extract.split('. ').slice(0,3).join('. ').replace(/\.?$/,'.')})();
}
function viewLegacy(a){
  theme(a);document.title=a.nombre+' · Mis viajes';
  const ss=secs.filter(s=>s.album_id===a.id).sort(byOrden);
  app.innerHTML=`<section class="band hero"><div class="wrap"><div><a class="back" href="#inicio">← Mis viajes</a><h1>${esc(a.nombre)}</h1><p class="sub">Álbum de la versión anterior · ${ss.length} páginas. Ahora puedes crear un álbum por país con sus ciudades.</p><div class="actions"><button class="ghost" id="delA" type="button">Borrar álbum</button></div></div><div class="spin">${motif(a)}</div></div></section>
  <section class="band"><div class="wrap"><div class="cards">${ss.map((c,i)=>`<a class="pc" href="#p-${esc(c.id)}"><div class="ph">${cardImg(c)}</div><h3 style="margin-top:12px">${esc(c.nombre)}</h3><div class="meta">${(c.lugares||[]).length} lugares</div></a>`).join('')}</div></div></section>`;
  document.getElementById('delA').onclick=()=>confirmDlg(`¿Borrar el álbum ${a.nombre} con todas sus páginas?`,async()=>{await deleteAlbum(a);location.hash='inicio';render()});
}
function cityHero(c,a,small,title){
  return `<section class="photohero${small?' small':''}"><div class="phbg" id="phbg"${c.foto?.big&&/^https:\/\//.test(c.foto.big)?` style="background-image:url('${esc(c.foto.big).replace(/'/g,'%27')}')"`:''}></div><div class="wrap phin"><a class="back" href="#${small?'p-'+esc(c.id):'a-'+esc(c.album_id)}">← ${small?esc(c.nombre):esc(a?.nombre||'Álbum')}</a><p class="hand" style="margin:0">${esc(a?.nombre||c.sub||'')}</p><h1>${small?(title||'Gastos en '+esc(c.nombre)):esc(c.nombre)}</h1>${small?'':`<div class="actions"><a class="btn acc" href="#g-${esc(c.id)}">Ver gastos</a><button class="ghost" id="editC" type="button">Cambiar foto o nombre</button></div>`}<div id="cred">${c.foto?credit(c.foto):''}</div></div></section>`;
}
async function fillInfo(c,a){
  const box=document.getElementById('info');if(!box)return;
  const cur=a?.pais?cityInfo(a.pais,c.nombre,c.wiki):null;
  const w=await wiki(c.wiki||c.nombre);
  if(!c.foto&&w?.big){const d=clone(c);d.foto={thumb:w.thumb,big:w.big,file:w.file,title:w.title};saveSec(d);return}
  if(c.foto?.thumb)photoTheme(c.foto.thumb,c);
  const d=(!cur||!cur.transporte.length||!cur.aeropuertos.length||!cur.dato)&&w?.qid?await wikidata(w.qid):null;
  const tr=cur?.transporte?.length?cur.transporte:(d?.tr||[]),ae=cur?.aeropuertos?.length?cur.aeropuertos:(d?.air||[]),dato=cur?.dato||autoDato(d);
  if(!document.getElementById('info'))return;
  const li=l=>l.length?`<ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="note">Sin datos todavía.</p>';
  box.innerHTML=`<div class="info"><div class="ic wide"><h3>Sobre ${esc(c.nombre)}</h3><p>${esc(w?.extract||'No encontramos una descripción para esta ciudad.')}</p>${w?.url?`<a class="note" href="${esc(w.url)}" target="_blank" rel="noopener">Leer más en Wikipedia</a>`:''}</div>
   <div class="ic"><h3>Transporte público</h3>${li(tr)}</div><div class="ic"><h3>Aeropuertos</h3>${li(ae)}</div>
   ${dato?`<div class="ic fact"><h3>Dato curioso</h3><p class="hand" style="font-size:24px;margin:0">${esc(dato)}</p></div>`:''}</div><p class="note" style="margin-top:10px">${cur?'Información de referencia; verifica horarios y rutas antes de viajar.':'Datos automáticos de Wikipedia y Wikidata; pueden estar incompletos.'}</p>`;
}
function albumDialog(){
  dlgForm.onsubmit=null;dlgForm.oninput=null;
  const conts=Object.keys(K.continentes),st={cont:conts[0],q:'',sel:new Set()};
  const all=Object.keys(REG).sort((x,y)=>x.localeCompare(y,'es'));
  const draw=()=>{
    const have=new Set(albums.map(a=>a.pais).filter(Boolean));
    const list=st.q?all.filter(p=>p.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().includes(st.q.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase())):all.filter(p=>REG[p].cont===st.cont);
    dlgForm.innerHTML=`<h3 style="font-size:24px">Agregar países</h3>
     <label>Buscar un país<input id="qP" value="${esc(st.q)}" placeholder="Ej. Colombia" autocomplete="off"></label>
     ${st.q?'':`<div class="chips" role="group" aria-label="Continente">${conts.map(c=>`<button type="button" data-c="${esc(c)}" aria-pressed="${c===st.cont}">${esc(c)}</button>`).join('')}</div>`}
     <div class="picks">${list.map(p=>`<label><input type="checkbox" value="${esc(p)}"${st.sel.has(p)||have.has(p)?' checked':''}${have.has(p)?' disabled':''}>${esc(p)}${have.has(p)?' <span class="note">(ya está)</span>':''}</label>`).join('')||'<p class="note">No encontramos ese país.</p>'}</div>
     <p class="note" style="margin:0">${st.sel.size?`Seleccionados: ${[...st.sel].map(esc).join(', ')}`:'Marca uno o varios países.'}</p>
     <div class="row"><button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok" ${st.sel.size?'':'disabled'}>Crear ${st.sel.size>1?st.sel.size+' álbumes':'álbum'}</button></div>`;
    const q=dlgForm.querySelector('#qP');q.oninput=()=>{st.q=q.value;draw();const n=dlgForm.querySelector('#qP');n.focus();n.setSelectionRange(n.value.length,n.value.length)};
    dlgForm.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{st.cont=b.dataset.c;draw()});
    dlgForm.querySelectorAll('.picks input:not([disabled])').forEach(x=>x.onchange=()=>{x.checked?st.sel.add(x.value):st.sel.delete(x.value);draw()});
  };
  dlgForm.onsubmit=e=>{e.preventDefault();if(e.submitter?.value!=='ok')return dlg.close();const l=[...st.sel];dlg.close();createCountries(l)};
  draw();dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}
function cityDialog(a){
  dlgForm.onsubmit=null;dlgForm.oninput=null;
  const sug=suggestions(a.pais),have=new Set(secs.filter(s=>s.album_id===a.id).map(s=>s.nombre)),st={sel:new Map(),q:'',res:[],busy:false};
  const draw=()=>{
    dlgForm.innerHTML=`<h3 style="font-size:24px">Ciudades de ${esc(a.nombre)}</h3>
     ${sug.length?`<div><span class="note">${K.ciudades[a.pais]?'Ciudades sugeridas, con transporte, aeropuertos y dato curioso':'Sugerencia'}</span><div class="picks">${sug.map((c,i)=>`<label><input type="checkbox" data-s="${i}"${st.sel.has(c.nombre)||have.has(c.nombre)?' checked':''}${have.has(c.nombre)?' disabled':''}>${esc(c.nombre)}</label>`).join('')}</div></div>`:''}
     <div><label>Buscar otra ciudad<div style="display:flex;gap:8px"><input id="qC" value="${esc(st.q)}" placeholder="Ej. Barichara" autocomplete="off"><button type="button" id="goC">Buscar</button></div></label>
     <div class="list" style="margin-top:8px">${st.busy?'<p class="note">Buscando…</p>':st.res.map((r,i)=>`<label class="item" style="border-left-width:1px;display:flex;gap:10px;align-items:flex-start;color:var(--ink)"><input type="checkbox" data-r="${i}" style="width:20px;min-height:20px;margin-top:3px"${st.sel.has(r.title)?' checked':''}><span><b style="font-size:16px">${esc(r.title)}</b><br><span class="note">${esc(r.snippet.slice(0,110))}…</span></span></label>`).join('')}</div></div>
     <p class="note" style="margin:0">${st.sel.size?`Se crearán ${st.sel.size} ${st.sel.size===1?'álbum':'álbumes'}: ${[...st.sel.keys()].map(esc).join(', ')}`:'Elige una o varias ciudades.'}</p>
     <div class="row"><button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok"${st.sel.size?'':' disabled'}>Crear álbumes</button></div>`;
    dlgForm.querySelectorAll('[data-s]').forEach(x=>x.onchange=()=>{const c=sug[x.dataset.s];x.checked?st.sel.set(c.nombre,c):st.sel.delete(c.nombre);draw()});
    dlgForm.querySelectorAll('[data-r]').forEach(x=>x.onchange=()=>{const r=st.res[x.dataset.r];const nombre=r.title.replace(/ \(.*\)$/,'');x.checked?st.sel.set(r.title,{nombre,wiki:r.title,tema:''}):st.sel.delete(r.title);draw()});
    const q=dlgForm.querySelector('#qC'),go=async()=>{st.q=q.value.trim();if(!st.q)return;st.busy=true;draw();st.res=await wikiSearch(st.q+' '+a.pais);st.busy=false;draw()};
    dlgForm.querySelector('#goC').onclick=go;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
  };
  dlgForm.onsubmit=e=>{e.preventDefault();if(e.submitter?.value!=='ok')return dlg.close();const l=[...st.sel.values()];dlg.close();addCities(a,l)};
  draw();dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}
function editCityDialog(c){
  dlgForm.onsubmit=null;dlgForm.oninput=null;const st={res:[],q:c.nombre};
  const draw=()=>{dlgForm.innerHTML=`<h3 style="font-size:24px">${esc(c.nombre)}</h3><label>Nombre<input id="nm" value="${esc(c.nombre)}" maxlength="80"></label>
   <label>Buscar otra foto de portada (lugar de Wikipedia)<div style="display:flex;gap:8px"><input id="qF" value="${esc(st.q)}"><button type="button" id="goF">Buscar</button></div></label>
   <div class="picks" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr))">${st.res.map((w,i)=>`<button type="button" data-f="${i}" style="height:auto;padding:6px;display:grid;gap:4px;text-align:left"><img src="${esc(w.thumb)}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px"><span style="font-size:13px">${esc(w.title)}</span></button>`).join('')}</div>
   <div class="row"><button type="button" id="delC" style="margin-right:auto">Borrar ciudad</button><button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok">Guardar nombre</button></div>`;
   const go=async()=>{const r=await wikiSearch(dlgForm.querySelector('#qF').value);st.q=dlgForm.querySelector('#qF').value;st.res=(await Promise.all(r.map(x=>wiki(x.title)))).filter(w=>w&&w.thumb);draw()};
   dlgForm.querySelector('#goF').onclick=go;
   dlgForm.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const w=st.res[b.dataset.f];const d=clone(c);d.foto={thumb:w.thumb,big:w.big,file:w.file,title:w.title};dlg.close();saveSec(d)});
   if(!can(getA(c.album_id),'borrar'))dlgForm.querySelector('#delC').remove();else dlgForm.querySelector('#delC').onclick=()=>{dlg.close();setTimeout(()=>confirmDlg(`¿Borrar ${c.nombre} con sus lugares, hospedajes, fotos y gastos?`,async()=>{await deleteSec(c);location.hash='a-'+c.album_id;render()}),0)}};
  dlgForm.onsubmit=e=>{e.preventDefault();const v=dlgForm.querySelector('#nm').value.trim();dlg.close();if(e.submitter?.value==='ok'&&v&&v!==c.nombre)saveSec({...clone(c),nombre:v.slice(0,80)})};
  draw();dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}

/* ---------- permisos, compartir y administración ---------- */
let memb={},invites=[],isAdmin=false;
const own=a=>a&&a.user_id===user?.id;
const can=(a,p)=>{if(!a)return false;if(own(a))return true;const m=memb[a.id];return!!m&&m.estado==='aceptada'&&(p==='ver'||m['puede_'+p])};
const permTxt=m=>{const l=['ver'];if(m.puede_cargar)l.push('cargar');if(m.puede_editar)l.push('editar');if(m.puede_borrar)l.push('borrar');return l.join(', ')};
async function loadShare(){
  const [i,ad]=await Promise.all([sb.rpc('mis_invitaciones'),sb.rpc('soy_admin')]);
  invites=i.data||[];memb={};invites.forEach(x=>memb[x.album_id]=x);isAdmin=!!ad.data;
}
function applyPerms(a,c){
  if(!a||own(a))return;
  const hide=sel=>app.querySelectorAll(sel).forEach(e=>e.remove());
  if(!can(a,'cargar')){hide('label.btn.pri:has(#up)');hide('#up');hide('#addC,#addC2');if(!(editing[c?.id]||{}).lugar)hide('#fL');if(!(editing[c?.id]||{}).hosp)hide('#fH');hide('#fG')}
  if(!can(a,'editar')){hide('[data-el],[data-eh],#editC,#fT,[data-ie]');app.querySelectorAll('[data-nota]').forEach(i=>i.readOnly=true);app.querySelectorAll('[data-cap]').forEach(i=>i.readOnly=true)}
  if(!can(a,'borrar')){hide('[data-dl],[data-dh],[data-delf],[data-dg]')}
  hide('#delA,#shareA,#finA');
  const m=memb[a.id];const tag=document.getElementById('permTag');if(tag&&m)tag.textContent=`Compartido por ${m.dueno} · puedes ${permTxt(m)}`;
}
function shareDialog(a){
  dlgForm.onsubmit=null;dlgForm.oninput=null;let list=[],msg='';
  const draw=()=>{
    dlgForm.innerHTML=`<h3 style="font-size:24px">Compartir ${esc(a.nombre)}</h3><p class="note" style="margin:0">La persona debe tener cuenta en Mis viajes. Verá este país y todas sus ciudades.</p>
     <div class="box" style="display:grid;gap:10px;background:var(--field);border-radius:12px;padding:12px"><label>Correo de la persona<input id="inv" type="email" placeholder="correo@ejemplo.com" autocomplete="off"></label>
      <div class="chips">${[['c','Cargar información y fotos'],['e','Editar'],['b','Borrar']].map(([k,l])=>`<label style="display:flex;gap:6px;align-items:center;color:var(--ink);font-size:15px"><input type="checkbox" id="p${k}" style="width:20px;min-height:20px">${l}</label>`).join('')}</div>
      <p class="note" style="margin:0">Sin marcar nada, solo podrá ver.</p>${msg}<button type="button" class="pri" id="sendInv">Enviar invitación</button></div>
     <div><h4 style="margin:6px 0">Personas con acceso</h4><div class="list" style="margin-top:6px">${list.length?list.map((m,i)=>`<div class="item" style="border-left-width:1px"><div class="top"><div><b style="font-size:16px">${esc(m.nombre||m.email)}</b><div class="note">${esc(m.email)} · ${m.estado==='aceptada'?'aceptó':'invitación pendiente'}</div></div><button type="button" class="mini" data-rm="${i}">Quitar</button></div>
       <div class="chips" style="margin-top:6px">${[['puede_cargar','Cargar'],['puede_editar','Editar'],['puede_borrar','Borrar']].map(([k,l])=>`<label style="display:flex;gap:6px;align-items:center;color:var(--ink);font-size:14px"><input type="checkbox" data-m="${i}" data-k="${k}"${m[k]?' checked':''} style="width:20px;min-height:20px">${l}</label>`).join('')}</div></div>`).join(''):'<p class="note">Todavía no has compartido este país.</p>'}</div></div>
     <div class="row"><button value="no" formnovalidate>Cerrar</button></div>`;
    dlgForm.querySelector('#sendInv').onclick=async()=>{const e=dlgForm.querySelector('#inv').value.trim();if(!/^\S+@\S+\.\S+$/.test(e)){msg='<div class="bad">Escribe un correo válido.</div>';return draw()}
      const{data,error}=await sb.rpc('invitar_miembro',{p_album:a.id,p_email:e,p_cargar:dlgForm.querySelector('#pc').checked,p_editar:dlgForm.querySelector('#pe').checked,p_borrar:dlgForm.querySelector('#pb').checked});
      msg=error?'<div class="bad">No se pudo enviar la invitación.</div>':data==='no_registrado'?'<div class="bad">Ese correo no tiene cuenta. Pídele que se registre primero en este sitio.</div>':data==='eres_tu'?'<div class="bad">Ese es tu propio correo.</div>':'<div class="ok">Invitación enviada. La verá al entrar a Mis viajes.</div>';await load()};
    dlgForm.querySelectorAll('[data-m]').forEach(x=>x.onchange=async()=>{const m=list[x.dataset.m];const{error}=await sb.from('album_members').update({[x.dataset.k]:x.checked}).eq('album_id',a.id).eq('user_id',m.user_id);if(error){msg='<div class="bad">No se pudo cambiar el permiso.</div>'}await load()});
    dlgForm.querySelectorAll('[data-rm]').forEach(x=>x.onclick=async()=>{const m=list[x.dataset.rm];await sb.from('album_members').delete().eq('album_id',a.id).eq('user_id',m.user_id);msg='';await load()});
  };
  const load=async()=>{const r=await sb.rpc('miembros_de',{p_album:a.id});list=r.data||[];draw()};
  dlgForm.onsubmit=e=>{e.preventDefault();dlg.close()};
  draw();load();dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}
function invitesBanner(){
  const p=invites.filter(x=>x.estado==='pendiente');if(!p.length)return'';
  return `<section class="band" style="padding-bottom:0"><div class="wrap"><div class="ic fact" style="display:grid;gap:10px"><h3 style="margin:0">Tienes ${p.length===1?'una invitación':p.length+' invitaciones'}</h3>${p.map(x=>`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span><b>${esc(x.dueno)}</b> te invitó a ver <b>${esc(x.album)}</b> (puedes ${esc(permTxt(x))})</span><span style="display:flex;gap:8px"><button class="pri mini" type="button" data-acc="${esc(x.album_id)}">Aceptar</button><button class="mini" type="button" data-dec="${esc(x.album_id)}">Rechazar</button></span></div>`).join('')}</div></div></section>`;
}
function bindInvites(){
  app.querySelectorAll('[data-acc],[data-dec]').forEach(b=>b.onclick=async()=>{b.disabled=true;const id=b.dataset.acc||b.dataset.dec;await sb.rpc('responder_invitacion',{p_album:id,p_aceptar:!!b.dataset.acc});await loadShare();await loadAll()});
}
async function viewAdmin(){
  theme(null);document.title='Usuarios · Mis viajes';
  if(!isAdmin){app.innerHTML='<section class="band"><div class="wrap"><p>Esta sección es solo para administradores.</p></div></section>';return}
  app.innerHTML='<section class="band"><div class="wrap"><h1>Usuarios</h1><p class="note">Cargando…</p></div></section>';
  const{data,error}=await sb.rpc('admin_usuarios');
  if(error){app.innerHTML='<section class="band"><div class="wrap"><p class="bad">No se pudieron cargar los usuarios.</p></div></section>';return}
  const q=(viewAdmin.q||'').toLowerCase(),rows=data.filter(u=>!q||(u.nombre+' '+u.email).toLowerCase().includes(q));
  const f=d=>d?new Date(d).toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric'}):'—';
  app.innerHTML=`<section class="band"><div class="wrap"><a class="back" href="#inicio" style="color:var(--soft)">← Mis viajes</a><h1>Usuarios registrados</h1>
   <div class="kpis" style="margin:18px 0"><div class="kpi"><div class="note">Personas</div><div class="v">${data.length}</div></div><div class="kpi"><div class="note">Sin confirmar correo</div><div class="v">${data.filter(u=>!u.confirmado).length}</div></div><div class="kpi"><div class="note">Bloqueadas</div><div class="v">${data.filter(u=>u.bloqueado).length}</div></div></div>
   <label style="max-width:420px">Buscar por nombre o correo<input id="qU" value="${esc(viewAdmin.q||'')}"></label>
   <table class="stack"><thead><tr><th>Nombre</th><th>Correo</th><th>Registro</th><th>Último acceso</th><th class="num">Países / ciudades</th><th>Estado</th><th></th></tr></thead><tbody>
   ${rows.map(u=>`<tr><td><b>${esc(u.nombre||'—')}</b>${u.es_admin?' <span class="note">(admin)</span>':''}</td><td>${esc(u.email)}</td><td>${f(u.creado)}</td><td>${f(u.ultimo_acceso)}</td><td class="num">${u.paises} / ${u.ciudades}</td><td>${u.bloqueado?'Bloqueado':u.confirmado?'Activo':'Sin confirmar'}</td><td><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="mini" type="button" data-ed="${esc(u.id)}">Editar</button>${u.id===user.id?'':`<button class="mini" type="button" data-bl="${esc(u.id)}">${u.bloqueado?'Desbloquear':'Bloquear'}</button><button class="mini" type="button" data-ad="${esc(u.id)}">${u.es_admin?'Quitar admin':'Hacer admin'}</button><button class="mini" type="button" data-del="${esc(u.id)}">Eliminar</button>`}</div></td></tr>`).join('')}</tbody></table></div></section>`;
  const qU=document.getElementById('qU');qU.onchange=()=>{viewAdmin.q=qU.value;viewAdmin()};
  const byId=id=>data.find(u=>u.id===id),run=async(fn,args,okMsg)=>{const{error}=await sb.rpc(fn,args);if(error)showErr('No se pudo completar la acción.');else if(okMsg){err=okMsg;banner()}viewAdmin()};
  app.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{const u=byId(b.dataset.ed);dlgForm.onsubmit=null;dlgForm.oninput=null;
    dlgForm.innerHTML=`<h3 style="font-size:22px">Editar usuario</h3><p class="note" style="margin:0">${esc(u.email)}</p><label>Nombre<input id="enm" value="${esc(u.nombre)}" maxlength="60"></label><div class="row"><button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok">Guardar</button></div>`;
    dlgForm.onsubmit=e=>{e.preventDefault();const v=dlgForm.querySelector('#enm').value;dlg.close();if(e.submitter?.value==='ok')run('admin_editar_usuario',{p_id:u.id,p_nombre:v})};dlg.onclose=null;dlg.showModal()});
  app.querySelectorAll('[data-bl]').forEach(b=>b.onclick=()=>{const u=byId(b.dataset.bl);confirmDlg(u.bloqueado?`¿Desbloquear a ${u.nombre||u.email}?`:`¿Bloquear a ${u.nombre||u.email}? No podrá entrar hasta que lo desbloquees.`,()=>run('admin_bloquear',{p_id:u.id,p_bloquear:!u.bloqueado}),u.bloqueado?'Sí, desbloquear':'Sí, bloquear')});
  app.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>{const u=byId(b.dataset.ad);confirmDlg(u.es_admin?`¿Quitar el rol de administrador a ${u.nombre||u.email}?`:`¿Dar rol de administrador a ${u.nombre||u.email}? Podrá ver y borrar usuarios.`,()=>run('admin_hacer_admin',{p_id:u.id,p_admin:!u.es_admin}),'Sí, confirmar')});
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const u=byId(b.dataset.del);confirmDlg(`¿Eliminar a ${u.nombre||u.email}? Se borran su cuenta, sus álbumes y sus fotos. No se puede deshacer.`,async()=>{
    const{data:ids}=await sb.rpc('admin_secciones',{p_id:u.id});const paths=[];for(const sid of ids||[]){for(const pre of ['s/'+sid,u.id+'/'+sid]){const{data:fs}=await sb.storage.from('fotos').list(pre,{limit:1000});(fs||[]).forEach(x=>paths.push(pre+'/'+x.name))}}
    for(let i=0;i<paths.length;i+=100)await sb.storage.from('fotos').remove(paths.slice(i,i+100));
    run('admin_borrar_usuario',{p_id:u.id},'Usuario eliminado.')},'Sí, eliminar')});
}

let editing={};
function viewSec(c){
  theme(c);document.title=c.nombre+' · Mis viajes';
  const a=getA(c.album_id),ed=editing[c.id]||{},fotos=c.fotos||[],lug=c.lugares||[],hos=c.hospedajes||[];
  fotos.forEach(f=>pending.push(f.path));
  const L=ed.lugar?lug.find(x=>x.id===ed.lugar):null,H=ed.hosp?hos.find(x=>x.id===ed.hosp):null;
  app.innerHTML=cityHero(c,a)+`<section class="band" style="padding-bottom:0"><div class="wrap" id="info"><p class="note">Cargando información de la ciudad…</p></div></section>
  ${a?.tipo==='pais'?`<section class="band" style="padding-bottom:0"><div class="wrap"><div class="rhead"><h2 style="margin:0">Qué hacer en ${esc(c.nombre)}</h2><div style="display:flex;gap:8px;flex-wrap:wrap">${c.itinerario?`<a class="btn acc" href="#i-${esc(c.id)}">Ver mi itinerario</a>`:`<a class="btn acc" href="#i-${esc(c.id)}" data-ie>Ármame un itinerario</a>`}${isAdmin?'<button class="pri" id="addR" type="button">Agregar lugar recomendado</button>':''}</div></div><div id="recoBox"><p class="note">Cargando recomendaciones…</p></div></div></section>`:''}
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
  const eC=document.getElementById('editC');if(eC)eC.onclick=()=>editCityDialog(c);
  fillInfo(c,a);
  if(a?.tipo==='pais'){fillReco(a,c);const aR=document.getElementById('addR');if(aR)aR.onclick=()=>recoDialog(a,null,c.nombre)}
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
  applyPerms(a,c);
}
async function shrink(file){
  try{const bm=await createImageBitmap(file),k=Math.min(1,1800/Math.max(bm.width,bm.height));if(k===1&&file.size<1.5e6)return file;const cv=document.createElement('canvas');cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);return await new Promise(r=>cv.toBlob(b=>r(b||file),'image/jpeg',.85))}catch(e){return file}
}
async function upload(id,files){
  for(const [i,f] of files.entries()){
    const msg=document.getElementById('upMsg');if(msg)msg.textContent=`Subiendo foto ${i+1} de ${files.length}…`;
    const b=await shrink(f),ext=b.type==='image/png'?'png':b.type==='image/webp'?'webp':b.type==='image/gif'?'gif':'jpg';
    const path=`s/${id}/${crypto.randomUUID()}.${ext}`;
    const{error}=await sb.storage.from('fotos').upload(path,b,{contentType:b.type||'image/jpeg'});
    if(error){showErr('Una foto no se pudo subir. Usa JPG, PNG o WebP de menos de 10 MB.');continue}
    const d=clone(getS(id));d.fotos=[...(d.fotos||[]),{path,cap:''}];await saveSec(d);
  }
}
function viewGastos(c){
  theme(c);document.title='Gastos · '+c.nombre;if(c.foto?.thumb)photoTheme(c.foto.thumb,c);
  const last=ls.get('viajes-moneda','COP'),tasas=c.tasas||{},g=[...(c.gastos||[])].sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));
  const byCur={};g.forEach(x=>byCur[x.moneda]=(byCur[x.moneda]||0)+Number(x.monto||0));
  const rate=m=>m==='COP'?1:Number(tasas[m])||0;
  const missing=Object.keys(byCur).filter(m=>!rate(m));
  const cop=Object.entries(byCur).reduce((a,[m,v])=>a+v*rate(m),0);
  const byCat={};g.forEach(x=>{const r=rate(x.moneda);if(r)byCat[x.cat]=(byCat[x.cat]||0)+x.monto*r});
  const maxC=Math.max(1,...Object.values(byCat)),days=new Set(g.map(x=>x.fecha).filter(Boolean)).size;
  app.innerHTML=cityHero(c,getA(c.album_id),true)+`
  <section class="band"><div class="wrap">
   <div class="kpis"><div class="kpi"><div class="note">Total en pesos colombianos</div><div class="v">${money(cop,'COP')}</div><div class="note">${missing.length?`Falta la tasa de ${missing.map(esc).join(', ')}`:days?`${money(cop/days,'COP')} por día con gastos`:'Sin gastos todavía'}</div></div>
   ${Object.entries(byCur).map(([m,v])=>`<div class="kpi"><div class="note">Pagado en ${esc(m)}</div><div class="v">${money(v,m)}</div>${m!=='COP'&&rate(m)?`<div class="note">≈ ${money(v*rate(m),'COP')}</div>`:''}</div>`).join('')}</div>
   ${Object.keys(byCat).length?`<h3 style="margin:26px 0 4px;font-size:20px">Por categoría (en COP)</h3><div class="bars">${CATS.filter(k=>byCat[k]).map(k=>`<div class="bar"><span>${k}</span><span class="t"><i style="width:${(byCat[k]/maxC*100).toFixed(1)}%"></i></span><span class="n">${money(byCat[k],'COP')}</span></div>`).join('')}</div>`:''}
   <form class="box" id="fG" style="margin-top:28px"><h3 style="font-size:20px">Nuevo gasto</h3><div class="grid-f"><label>Fecha<input type="date" name="fecha" value="${today()}"></label><label>Concepto<input name="concepto" required maxlength="120" placeholder="Ej. Bus a Copacabana"></label><label>Categoría<select name="cat">${CATS.map(k=>`<option>${k}</option>`).join('')}</select></label><label>Monto<input name="monto" type="number" min="0" step="any" inputmode="decimal" required></label><label>Moneda<select name="moneda">${CUR.map(m=>`<option${m===last?' selected':''}>${m}</option>`).join('')}</select></label><label>Foto del recibo (opcional)<input type="file" name="rec" accept="image/jpeg,image/png,image/webp"></label><button class="pri" type="submit">Agregar gasto</button></div></form>
   ${Object.keys(byCur).some(m=>m!=='COP')?`<form class="box" id="fT"><h3 style="font-size:20px">Tasas de cambio a COP</h3><p class="note" style="margin:0">Cuántos pesos colombianos valió 1 unidad de cada moneda en tu viaje.</p><div class="grid-f">${Object.keys(byCur).filter(m=>m!=='COP').map(m=>`<label>1 ${esc(m)} =<input name="${esc(m)}" type="number" min="0" step="any" inputmode="decimal" value="${esc(tasas[m]??'')}" placeholder="COP"></label>`).join('')}<button type="submit">Guardar tasas</button></div></form>`:''}
   <h2 style="margin-top:32px">Detalle</h2>
   ${g.length?`<table class="stack"><thead><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th class="num">Monto</th><th>Recibo</th><th></th></tr></thead><tbody>${g.map(x=>`<tr><td>${fmtD(x.fecha)}</td><td>${esc(x.concepto)}</td><td>${esc(x.cat)}</td><td class="num">${money(x.monto,x.moneda)}</td><td>${x.foto?`<button class="mini" type="button" data-rv="${esc(x.id)}">Ver recibo</button>`:''}</td><td><button class="mini" data-dg="${esc(x.id)}" type="button">Borrar</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Todavía no hay gastos.</div>'}
  </div></section>`;
  applyPerms(getA(c.album_id),c);
  const fGe=document.getElementById('fG');if(fGe)fGe.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target)),file=v.rec;delete v.rec;v.monto=Number(v.monto);if(!(v.monto>=0))return;if(!CUR.includes(v.moneda))v.moneda='COP';ls.set('viajes-moneda',v.moneda);
    if(file&&file.size){const bt=fGe.querySelector('[type=submit]');bt.disabled=true;bt.textContent='Subiendo recibo…';const b=await shrink(file),path=`s/${c.id}/${crypto.randomUUID()}.${b.type==='image/png'?'png':b.type==='image/webp'?'webp':'jpg'}`;const{error}=await sb.storage.from('fotos').upload(path,b,{contentType:b.type||'image/jpeg'});if(error)showErr('El recibo no se pudo subir; guardé el gasto sin foto.');else v.foto=path}
    const d=clone(getS(c.id));d.gastos=[...(d.gastos||[]),{id:uid(),...v}];saveSec(d)};
  g.forEach(x=>{if(x.foto)pending.push(x.foto)});
  app.querySelectorAll('[data-rv]').forEach(b=>b.onclick=async()=>{const x=g.find(y=>y.id===b.dataset.rv);await sign([x.foto]);viewer.querySelector('img').src=urls[x.foto]||'';viewer.querySelector('p').textContent=x.concepto+' · '+money(x.monto,x.moneda);viewer.showModal()});
  const fT=document.getElementById('fT');if(fT)fT.onsubmit=e=>{e.preventDefault();const d=clone(c);d.tasas=d.tasas||{};for(const[k,v]of new FormData(fT))if(CUR.includes(k))d.tasas[k]=v===''?null:Number(v);saveSec(d)};
  app.querySelectorAll('[data-dg]').forEach(b=>b.onclick=()=>confirmDlg('¿Borrar este gasto?',async()=>{const d=clone(c),x=d.gastos.find(y=>y.id===b.dataset.dg);d.gastos=d.gastos.filter(y=>y.id!==b.dataset.dg);await saveSec(d);if(x?.foto)sb.storage.from('fotos').remove([x.foto])}));
}

/* ---------- mis gustos ---------- */
let prefs={},prefsAsked=false;const editMode={};
const Q_PREFS=[
 {k:'primero',multi:true,t:'Al llegar a una ciudad nueva, ¿qué te gusta conocer primero?',o:[['historia','El centro histórico'],['museos','Museos y cultura'],['naturaleza','Parques y naturaleza'],['comida','Comida y mercados'],['miradores','Miradores y fotos'],['noche','La vida nocturna']]},
 {k:'transporte',t:'¿Cómo prefieres moverte?',o:[['publico','Transporte público'],['privado','Taxi o servicio privado'],['caminar','Caminando todo lo posible']]},
 {k:'hospedaje',t:'¿Dónde prefieres dormir?',o:[['hostal','Hostales'],['hotel','Hoteles'],['indiferente','Me da igual']]},
 {k:'noche',t:'En la noche eres más de…',o:[['discoteca','Discotecas y fiesta'],['bares','Bares tranquilos'],['relajado','Planes relajados y descansar']]},
 {k:'ritmo',t:'¿Qué ritmo de viaje te gusta?',o:[['tranquilo','Tranquilo, pocas cosas por día'],['normal','Equilibrado'],['intenso','Intenso, ver todo lo posible']]},
 {k:'presupuesto',t:'¿Cuál es tu presupuesto habitual?',o:[['economico','Económico'],['medio','Medio'],['alto','Alto']]}];
async function loadPrefs(){const{data}=await sb.from('profiles').select('prefs').eq('id',user.id).maybeSingle();prefs=data?.prefs||{}}
function maybeAskPrefs(){if(prefsAsked)return;prefsAsked=true;if(Object.keys(prefs).length||ls.get('prefs-later:'+user.id,0))return;setTimeout(()=>{if(!dlg.open)prefsDialog()},600)}
function prefsDialog(after){
  dlgForm.onsubmit=null;dlgForm.oninput=null;
  dlgForm.innerHTML=`<h3 style="font-size:24px">Cuéntanos cómo viajas</h3><p class="note" style="margin:0">Con esto armamos itinerarios a tu medida. Puedes cambiarlo cuando quieras en "Mis gustos".</p>
  ${Q_PREFS.map(q=>`<fieldset class="qp"><legend>${esc(q.t)}${q.multi?' <span class="note">(hasta 2)</span>':''}</legend><div class="opts">${q.o.map(([v,l])=>`<label class="opt"><input type="${q.multi?'checkbox':'radio'}" name="${q.k}" value="${v}"${(q.multi?(prefs[q.k]||[]).includes(v):prefs[q.k]===v)?' checked':''}><span>${esc(l)}</span></label>`).join('')}</div></fieldset>`).join('')}
  <div class="row"><button value="no" formnovalidate>Más tarde</button><button class="pri" value="ok">Guardar mis gustos</button></div>`;
  dlgForm.onchange=e=>{const t=e.target;if(t.name==='primero'&&dlgForm.querySelectorAll('[name=primero]:checked').length>2)t.checked=false};
  dlgForm.onsubmit=async e=>{e.preventDefault();const ok=e.submitter?.value==='ok',fd=new FormData(dlgForm);dlgForm.onchange=null;dlg.close();ls.set('prefs-later:'+user.id,Date.now());
    if(ok){const p={};Q_PREFS.forEach(q=>{p[q.k]=q.multi?fd.getAll(q.k):(fd.get(q.k)||'')});const{error}=await sb.from('profiles').update({prefs:p}).eq('id',user.id);if(error)showErr('No se pudieron guardar tus gustos.');else prefs=p}
    if(after)after();else render()};
  dlg.onclose=()=>{dlgForm.onchange=null};dlg.returnValue='';dlg.showModal();
}
const prefTxt=()=>{const l=[];Q_PREFS.forEach(q=>{const v=prefs[q.k];if(!v||(Array.isArray(v)&&!v.length))return;const lab=x=>q.o.find(o=>o[0]===x)?.[1]||x;l.push(Array.isArray(v)?v.map(lab).join(' y '):lab(v))});return l.join(' · ')};

/* ---------- lugares recomendados ---------- */
const RCATS={comida:'Comida',cafe:'Café',museo:'Museos',bar:'Bares',discoteca:'Club nocturno',parque:'Parques',atraccion:'Atracciones',compras:'Compras',hotel:'Hoteles',hostal:'Hostales'};
const MOMS={desayuno:'Desayuno',manana:'Mañana',almuerzo:'Almuerzo',tarde:'Tarde',cena:'Cena',noche:'Noche'};
const recoCache={};
async function loadReco(pais,force){if(!force&&recoCache[pais])return recoCache[pais];const{data,error}=await sb.from('recomendados').select('*').eq('pais',pais).order('nombre');if(error)return[];return recoCache[pais]=data||[]}
const tmode=()=>({publico:'transit',privado:'driving',caminar:'walking'})[prefs.transporte]||'transit';
const hasXY=x=>x&&x.lat!=null&&x.lng!=null&&x.lat!==''&&x.lng!=='';
const placeQ=(x,city,pais)=>hasXY(x)?`${x.lat},${x.lng}`:[x.nombre||x.n,x.direccion||x.dir,city,pais].filter(Boolean).join(', ');
const howTo=(x,city,pais,from)=>`https://www.google.com/maps/dir/?api=1${from?'&origin='+encodeURIComponent(from):''}&destination=${encodeURIComponent(placeQ(x,city,pais))}&travelmode=${tmode()}`;
const costTxt=(mn,mx,cur)=>{const has=v=>v!=null&&v!=='';if(!has(mn)&&!has(mx))return'';if(has(mn)&&has(mx)&&+mn!==+mx)return`${money(mn,cur||'COP')} – ${money(mx,cur||'COP')}`;return money(has(mx)?mx:mn,cur||'COP')};
async function fillReco(a,c){
  const box=document.getElementById('recoBox');if(!box)return;
  const all=await loadReco(a.pais),list=c?all.filter(x=>x.ciudad===c.nombre||!x.ciudad):all;
  if(!document.getElementById('recoBox'))return;
  if(!list.length){box.innerHTML=`<p class="note">${isAdmin?'Todavía no hay lugares recomendados. Agrega el primero.':'Todavía no hay lugares recomendados aquí. El itinerario usará lugares de OpenStreetMap.'}</p>`;return}
  const groups={};list.forEach(x=>(groups[x.categoria]=groups[x.categoria]||[]).push(x));
  box.innerHTML=Object.keys(RCATS).filter(k=>groups[k]).map(k=>`<h3 class="rcat">${RCATS[k]}</h3><div class="rgrid">${groups[k].map(x=>{const city=x.ciudad||(c?.nombre||'');return`<div class="rc"><div class="top"><b>${esc(x.nombre)}</b>${!c&&x.ciudad?`<span class="tag">${esc(x.ciudad)}</span>`:''}</div>${x.descripcion?`<p>${esc(x.descripcion)}</p>`:''}<div class="note">${x.direccion?esc(x.direccion)+' · ':''}${(x.momentos||[]).map(m=>MOMS[m]).filter(Boolean).join(', ')}</div>${costTxt(x.costo_min,x.costo_max,x.moneda)?`<div class="cost">Gasto estimado: ${costTxt(x.costo_min,x.costo_max,x.moneda)} por persona</div>`:''}<div class="acts"><a class="btn mini" href="${esc(howTo(x,city,a.pais))}" target="_blank" rel="noopener">Cómo llegar</a>${isAdmin?`<button class="mini" type="button" data-re="${esc(x.id)}">Editar</button><button class="mini" type="button" data-rd="${esc(x.id)}">Borrar</button>`:''}</div></div>`}).join('')}</div>`).join('');
  box.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>recoDialog(a,all.find(x=>x.id===b.dataset.re),c?.nombre||''));
  box.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{const x=all.find(y=>y.id===b.dataset.rd);confirmDlg(`¿Borrar ${x.nombre} de los recomendados?`,async()=>{const{error}=await sb.from('recomendados').delete().eq('id',x.id);if(error)showErr('No se pudo borrar.');await loadReco(a.pais,true);render()})});
}
function recoDialog(a,x,ciudad){
  dlgForm.onsubmit=null;dlgForm.oninput=null;x=x||{ciudad,categoria:'comida',momentos:[],moneda:'COP'};
  const cities=[...new Set([...secs.filter(s=>s.album_id===a.id).map(s=>s.nombre),...curated(a.pais).map(s=>s.nombre)])];
  dlgForm.innerHTML=`<h3 style="font-size:24px">${x.id?'Editar':'Agregar'} lugar recomendado</h3><p class="note" style="margin:0">Lo verán todas las personas que tengan ${esc(a.pais)} en sus álbumes, y se usa al armar itinerarios.</p>
   <div class="grid-f"><label>Nombre<input name="nombre" required maxlength="120" value="${esc(x.nombre)}"></label>
   <label>Ciudad<input name="ciudad" list="rcities" maxlength="80" value="${esc(x.ciudad)}" placeholder="Vacío = todo el país"><datalist id="rcities">${cities.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label>
   <label>Categoría<select name="categoria">${Object.entries(RCATS).map(([k,l])=>`<option value="${k}"${x.categoria===k?' selected':''}>${l}</option>`).join('')}</select></label></div>
   <fieldset class="qp"><legend>¿Para qué momento del día?</legend><div class="opts">${Object.entries(MOMS).map(([k,l])=>`<label class="opt"><input type="checkbox" name="momentos" value="${k}"${(x.momentos||[]).includes(k)?' checked':''}><span>${l}</span></label>`).join('')}</div></fieldset>
   <label>Descripción<textarea name="descripcion" maxlength="600" placeholder="Qué pedir, por qué ir, consejos…">${esc(x.descripcion)}</textarea></label>
   <div class="grid-f"><label>Gasto mínimo por persona<input name="costo_min" type="number" min="0" step="any" value="${esc(x.costo_min??'')}"></label><label>Gasto máximo por persona<input name="costo_max" type="number" min="0" step="any" value="${esc(x.costo_max??'')}"></label><label>Moneda<select name="moneda">${CUR.map(m=>`<option${(x.moneda||'COP')===m?' selected':''}>${m}</option>`).join('')}</select></label></div>
   <label>Dirección<input name="direccion" maxlength="200" value="${esc(x.direccion)}"></label>
   <div class="grid-f"><label>Latitud<input name="lat" type="number" step="any" value="${esc(x.lat??'')}"></label><label>Longitud<input name="lng" type="number" step="any" value="${esc(x.lng??'')}"></label><button type="button" id="geo">Buscar ubicación</button></div><p class="note" id="geoMsg" style="margin:0">La ubicación sirve para que "Cómo llegar" lleve al punto exacto. Si la dejas vacía se busca por nombre y dirección.</p>
   <div class="row"><button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok">Guardar</button></div>`;
  dlgForm.querySelector('#geo').onclick=async()=>{const f=new FormData(dlgForm),q=[f.get('nombre'),f.get('direccion'),f.get('ciudad'),a.pais].filter(Boolean).join(', '),m=dlgForm.querySelector('#geoMsg');m.textContent='Buscando…';
    try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=es&q='+encodeURIComponent(q)).then(r=>r.json());if(r[0]){dlgForm.lat.value=(+r[0].lat).toFixed(6);dlgForm.lng.value=(+r[0].lon).toFixed(6);m.textContent='Encontrado: '+r[0].display_name}else m.textContent='No se encontró. Revisa el nombre o la dirección, o deja la ubicación vacía.'}catch(e){m.textContent='No se pudo buscar la ubicación.'}};
  dlgForm.onsubmit=async e=>{e.preventDefault();if(e.submitter?.value!=='ok')return dlg.close();const f=new FormData(dlgForm),n=k=>{const v=f.get(k);return v===''||v==null?null:Number(v)};
    const row={pais:a.pais,ciudad:String(f.get('ciudad')||'').trim(),nombre:String(f.get('nombre')).trim(),categoria:f.get('categoria'),momentos:f.getAll('momentos'),descripcion:f.get('descripcion')||'',costo_min:n('costo_min'),costo_max:n('costo_max'),moneda:f.get('moneda'),direccion:f.get('direccion')||'',lat:n('lat'),lng:n('lng')};
    const{error}=x.id?await sb.from('recomendados').update(row).eq('id',x.id):await sb.from('recomendados').insert(row);
    dlg.close();if(error)return showErr('No se pudo guardar el lugar recomendado.');await loadReco(a.pais,true);render()};
  dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}

/* ---------- ármame un itinerario ---------- */
const SLOT={desayuno:['Desayuno','8:00'],manana:['Mañana','9:30'],almuerzo:['Almuerzo','13:00'],tarde:['Tarde','15:00'],cena:['Cena','19:30'],noche:['Noche','21:30']};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
const km=(p,q)=>{if(!hasXY(p)||!hasXY(q))return 0;const r=Math.PI/180,d=Math.sin((q.lat-p.lat)*r/2)**2+Math.cos(p.lat*r)*Math.cos(q.lat*r)*Math.sin((q.lng-p.lng)*r/2)**2;return 12742*Math.asin(Math.sqrt(d))};
const osmCat=t=>{const tu=t.tourism,am=t.amenity;
  if(tu==='museum'||tu==='gallery')return'museo';if(tu==='hotel')return'hotel';if(tu==='hostel'||tu==='guest_house')return'hostal';
  if(am==='restaurant'||am==='marketplace')return'comida';if(am==='cafe'||am==='ice_cream')return'cafe';if(am==='bar'||am==='pub')return'bar';if(am==='nightclub')return'discoteca';
  if(tu==='attraction'||tu==='viewpoint'||tu==='zoo'||tu==='theme_park'||t.historic)return'atraccion';if(t.leisure)return'parque';if(t.shop==='mall')return'compras';return null};
async function overpass(lat,lon){
  const key='op1:'+lat.toFixed(3)+','+lon.toFixed(3),c=ls.get(key,null);if(c&&Date.now()-c.t<5*864e5)return c.v;
  const A=`(around:3500,${lat},${lon})`;
  const q=`[out:json][timeout:25];(nwr${A}[name][tourism~"^(museum|gallery|attraction|viewpoint|zoo|theme_park|hotel|hostel|guest_house)$"];nwr${A}[name][amenity~"^(restaurant|cafe|bar|pub|nightclub|marketplace|ice_cream)$"];nwr${A}[name][leisure~"^(park|garden)$"];nwr${A}[name][historic~"^(monument|castle|church|cathedral|archaeological_site|memorial|ruins|city_gate|fort|palace)$"];nwr${A}[name][shop=mall];);out center tags 1200;`;
  const OPS=['https://overpass-api.de/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass.private.coffee/api/interpreter'];let j=null;
  for(const u of OPS){try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),30000);const r=await fetch(u,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ac.signal});const tx=await r.text();clearTimeout(tm);if(r.ok&&tx[0]==='{'){j=JSON.parse(tx);break}}catch(e){}}
  if(!j)return null;
  try{
    const v=j.elements.map(e=>{const t=e.tags||{},cat=osmCat(t),la=e.lat??e.center?.lat,lo=e.lon??e.center?.lon;if(!cat||la==null)return null;
      let s=0;if(t.wikidata||t.wikipedia)s+=40;if(t.heritage)s+=15;if(t.website||t['contact:website'])s+=8;if(t['name:en'])s+=6;if(t.opening_hours)s+=5;if(t.cuisine)s+=3;if(e.type!=='node')s+=4;
      return{n:t.name,cat,sub:t.historic?'historia':t.tourism==='viewpoint'?'mirador':t.amenity==='marketplace'?'mercado':'',dir:[t['addr:street'],t['addr:housenumber']].filter(Boolean).join(' '),lat:+la.toFixed(6),lng:+lo.toFixed(6),src:'osm',score:s,stars:+t.stars||0,cocina:t.cuisine||''}}).filter(Boolean);
    v.sort((x,y)=>y.score-x.score);const seen=new Set(),out=[];for(const x of v){const k=norm(x.n);if(seen.has(k))continue;seen.add(k);out.push(x);if(out.length>=400)break}
    ls.set(key,{t:Date.now(),v:out});return out}catch(e){return null}
}
const candMem={};
async function candidates(c,a){
  if(candMem[c.id])return candMem[c.id];
  const w=await wiki(c.wiki||c.nombre);
  const reco=(await loadReco(a.pais,true)).filter(x=>x.ciudad===c.nombre).map(x=>({n:x.nombre,cat:x.categoria,mom:x.momentos||[],desc:x.descripcion,dir:x.direccion,lat:x.lat,lng:x.lng,cmin:x.costo_min,cmax:x.costo_max,mon:x.moneda,src:'reco',score:100,sub:''}));
  let osm=[],fail=false;if(w?.lat!=null){osm=await overpass(w.lat,w.lon);if(!osm){osm=[];fail=true}}
  const names=new Set(reco.map(x=>norm(x.n)));
  return candMem[c.id]={list:[...reco,...osm.filter(o=>!names.has(norm(o.n)))],center:w?.lat!=null?{lat:w.lat,lng:w.lon}:null,fail,nocoords:w?.lat==null};
}
const ACT=['museo','atraccion','parque','compras'];
function fits(k,x){
  if(x.mom?.length)return x.mom.includes(k);
  if(k==='desayuno')return x.cat==='cafe';
  if(k==='almuerzo'||k==='cena')return x.cat==='comida';
  if(k==='manana'||k==='tarde')return ACT.includes(x.cat)||x.sub==='mercado';
  if(k==='noche')return prefs.noche==='discoteca'?['discoteca','bar'].includes(x.cat):prefs.noche==='bares'?x.cat==='bar':(x.cat==='cafe'||x.sub==='mirador');
  return false;
}
const boost=x=>{const p=prefs.primero||[];let b=0;if(p.includes('historia')&&x.sub==='historia')b+=30;if(p.includes('museos')&&x.cat==='museo')b+=30;if(p.includes('naturaleza')&&x.cat==='parque')b+=30;if(p.includes('miradores')&&x.sub==='mirador')b+=30;if(p.includes('comida')&&x.sub==='mercado')b+=30;if(p.includes('noche')&&['bar','discoteca'].includes(x.cat))b+=20;
  if(x.cmax!=null&&x.cmax!==''){if(prefs.presupuesto==='economico')b-=Math.min(20,Math.log10(+x.cmax+1)*3);if(prefs.presupuesto==='alto')b+=5}return b};
const slim=x=>{const o={n:x.n,cat:x.cat,src:x.src};['sub','dir','desc','lat','lng','cmin','cmax','mon','cocina'].forEach(k=>{if(x[k]!=null&&x[k]!=='')o[k]=x[k]});return o};
const slotOrder=()=>{const r=prefs.ritmo||'normal';return['desayuno','manana',...(r==='intenso'?['manana']:[]),'almuerzo','tarde',...(r!=='tranquilo'?['tarde']:[]),'cena','noche']};
function rank(pool,k,last){pool.forEach(x=>x._s=x.score+(x.src==='reco'?60:0)+boost(x)-(last?km(last,x)*6:0)+Math.random()*8);return pool.sort((p,q)=>q._s-p._s)}
function buildPlan(cd,dias,modo){
  const used=new Set(),out=[];
  for(const fecha of dias){const slots=[];let last=null;
    for(const k of slotOrder()){let item=null;
      if(modo==='auto'){const pool=rank(cd.list.filter(x=>!used.has(norm(x.n))&&fits(k,x)),k,last);if(pool.length){item=slim(pool[0]);used.add(norm(item.n));if(hasXY(item))last=item}}
      slots.push({k,item,nota:''})}
    out.push({fecha,slots})}
  const hk=prefs.hospedaje==='hostal'?['hostal']:prefs.hospedaje==='hotel'?['hotel']:['hotel','hostal'];
  const hot=cd.list.filter(x=>hk.includes(x.cat)).map(x=>({x,s:x.score+(x.src==='reco'?60:0)-(cd.center?km(cd.center,x)*5:0)+(prefs.presupuesto==='alto'?x.stars*4:prefs.presupuesto==='economico'?-x.stars*3:0)})).sort((p,q)=>q.s-p.s).slice(0,3).map(o=>slim(o.x));
  return{dias:out,hotel:hot};
}
const dayList=(d1,d2)=>{const out=[];let d=new Date(d1+'T12:00:00');const end=new Date((d2||d1)+'T12:00:00');while(d<=end&&out.length<21){out.push(d.toISOString().slice(0,10));d=new Date(d.getTime()+864e5)}return out};
let itinRedo={};
function viewItin(c){
  const a=getA(c.album_id);theme(c);document.title='Itinerario · '+c.nombre;if(c.foto?.thumb)photoTheme(c.foto.thumb,c);
  const it=c.itinerario,canEd=can(a,'editar'),pais=a?.pais||'';
  const head=cityHero(c,a,true,'Itinerario en '+esc(c.nombre));
  if(!it||itinRedo[c.id]){
    if(!canEd){app.innerHTML=head+'<section class="band"><div class="wrap"><p>Todavía no hay itinerario para esta ciudad.</p></div></section>';return}
    app.innerHTML=head+`<section class="band"><div class="wrap" style="max-width:760px">
     <form class="box" id="fI"><h2 style="margin:0">Ármame un itinerario</h2><p class="note" style="margin:0">Dime cuándo vas a estar en ${esc(c.nombre)} y te propongo dónde desayunar, almorzar y cenar, qué conocer en la mañana y en la tarde, y planes para la noche.</p>
      <div class="grid-f"><label>Llego el<input type="date" name="desde" required value="${esc(it?.desde||today())}"></label><label>Me voy el<input type="date" name="hasta" required value="${esc(it?.hasta||today())}"></label></div>
      <fieldset class="qp"><legend>¿Cómo lo quieres?</legend><div class="opts"><label class="opt"><input type="radio" name="modo" value="auto" checked><span>Ármalo por mí según mis gustos</span></label><label class="opt"><input type="radio" name="modo" value="libre"><span>Lo armo yo, con sugerencias en cada momento</span></label></div></fieldset>
      <p class="note" style="margin:0">Tus gustos: ${esc(prefTxt()||'sin definir')} <button type="button" class="link" id="chP">Cambiar mis gustos</button></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pri" type="submit">Armar itinerario</button>${it?'<button type="button" id="cancelI">Cancelar</button>':''}</div><p class="note" id="iMsg" style="margin:0"></p></form></div></section>`;
    document.getElementById('chP').onclick=()=>prefsDialog(()=>render());
    const ci=document.getElementById('cancelI');if(ci)ci.onclick=()=>{itinRedo[c.id]=false;render()};
    document.getElementById('fI').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));if(f.hasta<f.desde)return document.getElementById('iMsg').textContent='La fecha de salida debe ser después de la llegada.';
      const bt=e.target.querySelector('[type=submit]');bt.disabled=true;document.getElementById('iMsg').textContent='Buscando los mejores lugares de '+c.nombre+'…';
      const cd=await candidates(c,a),p=buildPlan(cd,dayList(f.desde,f.hasta),f.modo);
      const d=clone(getS(c.id));d.itinerario={desde:f.desde,hasta:f.hasta,modo:f.modo,creado:new Date().toISOString(),...p};itinRedo[c.id]=false;
      if(cd.fail)showErr('No pude consultar los lugares de OpenStreetMap en este momento; usé solo los recomendados. Puedes rehacerlo más tarde.');saveSec(d)};
    return;
  }
  const from={};let total={};
  const row=(day,si,s,prev)=>{const x=s.item,[lab,hora]=SLOT[s.k]||[s.k,''];if(x&&(x.cmin!=null||x.cmax!=null)){const m=x.mon||'COP';total[m]=total[m]||[0,0];total[m][0]+=+(x.cmin??x.cmax)||0;total[m][1]+=+(x.cmax??x.cmin)||0}
    return`<div class="slot"><div class="when"><b>${lab}</b><span>${hora}</span></div><div class="what">${x?`<div><b>${esc(x.n)}</b> <span class="tag">${esc(RCATS[x.cat]||x.cat)}</span>${x.src==='reco'?' <span class="tag star">Recomendado</span>':''}</div>${x.desc?`<p>${esc(x.desc)}</p>`:''}<div class="note">${[x.dir,x.cocina?'Cocina: '+x.cocina.replace(/;/g,', '):'',costTxt(x.cmin,x.cmax,x.mon)?'Gasto estimado: '+costTxt(x.cmin,x.cmax,x.mon):''].filter(Boolean).map(esc).join(' · ')}</div>
      <div class="acts"><a class="btn mini" target="_blank" rel="noopener" href="${esc(howTo(x,c.nombre,pais,prev?placeQ(prev,c.nombre,pais):''))}">Cómo llegar${prev?' desde '+esc(prev.n):''}</a><button class="mini" type="button" data-ie data-pick="${day}:${si}">Cambiar</button><button class="mini" type="button" data-ie data-clr="${day}:${si}">Quitar</button></div>`
      :`<div class="note">Libre</div><div class="acts"><button class="mini pri" type="button" data-ie data-pick="${day}:${si}">Elegir lugar</button></div>`}
      <input class="nota" data-nota="${day}:${si}" value="${esc(s.nota)}" placeholder="Nota…" maxlength="200" aria-label="Nota"></div></div>`};
  const days=it.dias.map((d,di)=>{let prev=null;const rows=d.slots.map((s,si)=>{const h=row(di,si,s,prev);if(s.item)prev=s.item;return h}).join('');
    const pts=d.slots.map(s=>s.item).filter(Boolean),route=pts.length>1?`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(placeQ(pts[0],c.nombre,pais))}&destination=${encodeURIComponent(placeQ(pts[pts.length-1],c.nombre,pais))}${pts.length>2?'&waypoints='+encodeURIComponent(pts.slice(1,-1).slice(0,8).map(p=>placeQ(p,c.nombre,pais)).join('|')):''}&travelmode=${prefs.transporte==='privado'?'driving':'walking'}`:'';
    return`<div class="day"><div class="dh"><h3>Día ${di+1} · ${fmtD(d.fecha)}</h3>${route?`<a class="btn mini" target="_blank" rel="noopener" href="${esc(route)}">Ver la ruta del día</a>`:''}</div>${rows}</div>`}).join('');
  const tot=Object.entries(total).map(([m,[a1,b1]])=>a1===b1?money(a1,m):money(a1,m)+' – '+money(b1,m)).join(' + ');
  app.innerHTML=head+`<section class="band"><div class="wrap">
   <div class="rhead"><div><h2 style="margin:0">${fmtD(it.desde)}${it.hasta!==it.desde?' al '+fmtD(it.hasta):''}</h2><p class="note" style="margin:4px 0 0">${it.modo==='libre'?'Itinerario libre':'Armado según tus gustos'} · ${it.dias.length} ${it.dias.length===1?'día':'días'}${tot?' · Gasto estimado por persona: '+tot+' (solo lugares con precio)':''}</p></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-ie id="redoI">Rehacer</button><button type="button" id="prI">Imprimir</button><button type="button" data-ie id="delI">Borrar itinerario</button></div></div>
   ${it.hotel?.length?`<div class="ic" style="margin:18px 0"><h3>Dónde dormir</h3><div class="rgrid">${it.hotel.map(h=>`<div class="rc"><b>${esc(h.n)}</b> <span class="tag">${esc(RCATS[h.cat]||h.cat)}</span>${h.src==='reco'?' <span class="tag star">Recomendado</span>':''}${h.desc?`<p>${esc(h.desc)}</p>`:''}${costTxt(h.cmin,h.cmax,h.mon)?`<div class="cost">${costTxt(h.cmin,h.cmax,h.mon)} por noche</div>`:''}<div class="acts"><a class="btn mini" target="_blank" rel="noopener" href="${esc(howTo(h,c.nombre,pais))}">Cómo llegar</a></div></div>`).join('')}</div></div>`:''}
   ${days}<p class="note">Lugares marcados "Recomendado" los eligió el administrador; el resto viene de OpenStreetMap. Revisa horarios antes de ir.</p></div></section>`;
  const save=fn=>{const d=clone(getS(c.id));fn(d.itinerario);saveSec(d)};
  const at=s=>s.split(':').map(Number);
  app.querySelectorAll('[data-clr]').forEach(b=>b.onclick=()=>{const[di,si]=at(b.dataset.clr);save(t=>t.dias[di].slots[si].item=null)});
  app.querySelectorAll('[data-nota]').forEach(i=>i.onchange=()=>{const[di,si]=at(i.dataset.nota);save(t=>t.dias[di].slots[si].nota=i.value.slice(0,200))});
  app.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const[di,si]=at(b.dataset.pick);pickPlace(c,a,di,si)});
  document.getElementById('redoI').onclick=()=>{itinRedo[c.id]=true;render()};
  document.getElementById('delI').onclick=()=>confirmDlg('¿Borrar este itinerario?',()=>{const d=clone(c);d.itinerario=null;saveSec(d)});
  document.getElementById('prI').onclick=()=>print();
  applyPerms(a,c);
}
async function pickPlace(c,a,di,si){
  const it=c.itinerario,slot=it.dias[di].slots[si];let prev=null;for(let i=si-1;i>=0;i--)if(hasXY(it.dias[di].slots[i].item)){prev=it.dias[di].slots[i].item;break}
  dlgForm.onsubmit=null;dlgForm.oninput=null;dlgForm.innerHTML='<p class="note">Buscando opciones…</p>';dlg.onclose=null;dlg.returnValue='';dlg.showModal();
  const cd=await candidates(c,a),used=new Set(it.dias.flatMap(d=>d.slots.map(s=>norm(s.item?.n))));let all=false,q='';
  const draw=()=>{const pool=rank(cd.list.filter(x=>!used.has(norm(x.n))&&(all||fits(slot.k,x))&&(!q||norm(x.n).includes(norm(q)))),slot.k,prev).slice(0,40);
    dlgForm.innerHTML=`<h3 style="font-size:22px">${esc(SLOT[slot.k]?.[0]||'')} · Día ${di+1}</h3><label>Buscar<input id="pq" value="${esc(q)}" placeholder="Nombre del lugar"></label><label class="opt" style="width:max-content"><input type="checkbox" id="pall"${all?' checked':''}><span>Ver todas las categorías</span></label>
     <div class="plist">${pool.length?pool.map((x,i)=>`<button type="button" data-ch="${i}"><b>${esc(x.n)}</b><span class="note">${esc(RCATS[x.cat]||x.cat)}${x.src==='reco'?' · Recomendado':''}${prev&&hasXY(x)?' · a '+km(prev,x).toFixed(1)+' km':''}${costTxt(x.cmin,x.cmax,x.mon)?' · '+costTxt(x.cmin,x.cmax,x.mon):''}</span></button>`).join(''):`<p class="note">${cd.nocoords?'No encontré la ubicación de la ciudad para buscar lugares.':cd.fail?'No pude consultar lugares en este momento.':'No hay más opciones para este momento.'}</p>`}</div>
     <label>O escribe tu propio plan<input id="pown" maxlength="120" placeholder="Ej. Almuerzo en casa de la tía"></label><div class="row"><button value="no" formnovalidate>Cancelar</button><button class="pri" value="own">Usar lo que escribí</button></div>`;
    const pq=dlgForm.querySelector('#pq');pq.onchange=()=>{q=pq.value;draw()};dlgForm.querySelector('#pall').onchange=e=>{all=e.target.checked;draw()};
    dlgForm.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{const x=slim(pool[b.dataset.ch]);dlg.close();const d=clone(getS(c.id));d.itinerario.dias[di].slots[si].item=x;saveSec(d)})};
  dlgForm.onsubmit=e=>{e.preventDefault();const v=dlgForm.querySelector('#pown')?.value.trim();dlg.close();if(e.submitter?.value==='own'&&v){const d=clone(getS(c.id));d.itinerario.dias[di].slots[si].item={n:v.slice(0,120),cat:slot.k==='desayuno'?'cafe':['almuerzo','cena'].includes(slot.k)?'comida':'atraccion',src:'propio'};saveSec(d)}};
  draw();
}
function pickCityForItin(a,ss){
  dlgForm.onsubmit=null;dlgForm.oninput=null;
  dlgForm.innerHTML=`<h3 style="font-size:24px">¿Para qué ciudad?</h3>${ss.length?`<div class="plist">${ss.map(c=>`<button type="button" data-go="${esc(c.id)}"><b>${esc(c.nombre)}</b><span class="note">${c.itinerario?'Ya tiene itinerario: '+fmtD(c.itinerario.desde):'Sin itinerario'}</span></button>`).join('')}</div>`:'<p class="note">Primero agrega la ciudad que vas a visitar.</p>'}<div class="row"><button value="no" formnovalidate>Cerrar</button>${can(a,'cargar')?'<button class="pri" value="add">Agregar una ciudad</button>':''}</div>`;
  dlgForm.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{dlg.close();location.hash='i-'+b.dataset.go});
  dlgForm.onsubmit=e=>{e.preventDefault();dlg.close();if(e.submitter?.value==='add')setTimeout(()=>cityDialog(a),50)};
  dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}

/* ---------- viaje finalizado: presentación ---------- */
function finishDialog(a){
  dlgForm.onsubmit=null;dlgForm.oninput=null;
  dlgForm.innerHTML=`<h3 style="font-size:24px">¿Terminó tu viaje por ${esc(a.nombre)}?</h3><p class="note" style="margin:0">El álbum se mostrará como una presentación con tus fotos, lugares y hospedajes. Podrás seguir editándolo cuando quieras.</p>
   <label class="opt" style="width:max-content"><input type="checkbox" id="dg"${a.diapo_gastos?' checked':''}><span>Mostrar también las fotos de recibos de gastos</span></label><div class="row"><button value="no" formnovalidate>Cancelar</button><button class="pri" value="ok">Sí, viaje finalizado</button></div>`;
  dlgForm.onsubmit=e=>{e.preventDefault();const g=dlgForm.querySelector('#dg').checked;dlg.close();if(e.submitter?.value!=='ok')return;const x=clone(a);x.finalizado=true;x.diapo_gastos=g;editMode[a.id]=false;showIdx[a.id]=0;saveAlbum(x)};
  dlg.onclose=null;dlg.returnValue='';dlg.showModal();
}
function reopenTrip(a){confirmDlg(`¿Reabrir el viaje por ${a.nombre}? Volverá a verse como un álbum normal.`,()=>{const x=clone(a);x.finalizado=false;editMode[a.id]=false;saveAlbum(x)},'Sí, reabrir')}
const showIdx={};let showTimer=0;
function viewShow(a){
  document.title=a.nombre+' · Mis viajes';theme(a);
  const ss=secs.filter(s=>s.album_id===a.id).sort(byOrden),S=[];
  const rate=(c,m)=>m==='COP'?1:Number((c.tasas||{})[m])||0;
  const tot=ss.reduce((p,c)=>p+(c.gastos||[]).reduce((q,g)=>q+g.monto*rate(c,g.moneda),0),0);
  const dates=ss.flatMap(c=>[...(c.lugares||[]).map(l=>l.fecha),...(c.hospedajes||[]).flatMap(h=>[h.desde,h.hasta])]).filter(Boolean).sort();
  S.push({t:'cover',title:a.nombre,sub:[dates.length?fmtD(dates[0])+' – '+fmtD(dates[dates.length-1]):'',`${ss.length} ${ss.length===1?'ciudad':'ciudades'}`,ss.reduce((p,c)=>p+(c.fotos||[]).length,0)+' fotos'].filter(Boolean).join(' · ')});
  for(const c of ss){
    S.push({t:'city',c,title:c.nombre,sub:[(c.lugares||[]).length+' lugares',(c.hospedajes||[]).length+' hospedajes'].join(' · '),bg:c.foto?.big||''});
    (c.fotos||[]).forEach(f=>S.push({t:'photo',path:f.path,cap:f.cap,city:c.nombre}));
    const L=[...(c.lugares||[])].sort((x,y)=>(x.fecha||'').localeCompare(y.fecha||''));for(let i=0;i<L.length;i+=6)S.push({t:'list',city:c.nombre,title:'Lugares que visité',items:L.slice(i,i+6).map(l=>({h:l.nombre,s:fmtD(l.fecha),p:l.nota})),bg:c.foto?.big});
    const H=c.hospedajes||[];if(H.length)S.push({t:'list',city:c.nombre,title:'Dónde me hospedé',items:H.map(h=>({h:h.nombre+' '+'★'.repeat(Number(h.cal)||0),s:[h.tipo,h.desde?fmtD(h.desde)+(h.hasta?' al '+fmtD(h.hasta):''):''].filter(Boolean).join(' · '),p:h.nota})),bg:c.foto?.big});
    if(a.diapo_gastos){const G=c.gastos||[];if(G.length){const t=G.reduce((q,g)=>q+g.monto*rate(c,g.moneda),0);S.push({t:'list',city:c.nombre,title:'Gastos',items:[{h:'Total: '+money(t,'COP'),s:G.length+(G.length===1?' gasto':' gastos')},...CATS.map(k=>{const v=G.filter(g=>g.cat===k).reduce((q,g)=>q+g.monto*rate(c,g.moneda),0);return v?{h:k,s:money(v,'COP')}:null}).filter(Boolean)],bg:c.foto?.big});
      G.filter(g=>g.foto).forEach(g=>S.push({t:'photo',path:g.foto,cap:`${g.concepto} · ${money(g.monto,g.moneda)}${g.fecha?' · '+fmtD(g.fecha):''}`,city:c.nombre+' · recibo'}))}}
  }
  S.push({t:'end',title:'Fin del viaje',sub:[`${ss.length} ${ss.length===1?'ciudad':'ciudades'}`,ss.reduce((p,c)=>p+(c.lugares||[]).length,0)+' lugares',tot&&a.diapo_gastos?money(tot,'COP')+' en gastos':''].filter(Boolean).join(' · ')});
  S.forEach(s=>{if(s.path)pending.push(s.path)});
  let i=Math.min(showIdx[a.id]||0,S.length-1),play=false;
  app.innerHTML=`<section class="show" id="show" tabindex="-1"><div class="sbg" id="sbg"></div><div class="stage" id="stage"></div>
   <div class="sbar"><a class="btn mini" href="#inicio">← Mis viajes</a><span id="scount"></span><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="mini" type="button" id="sPrev" aria-label="Anterior">‹</button><button class="mini" type="button" id="sPlay">Reproducir</button><button class="mini" type="button" id="sNext" aria-label="Siguiente">›</button>${can(a,'cargar')||can(a,'editar')||own(a)?'<button class="mini" type="button" id="sEdit">Editar álbum</button>':''}</div></div>
   <div class="sdots" id="sdots"></div></section>`;
  let countryBg='';
  const draw=()=>{const st=document.getElementById('stage');if(!st)return;const s=S[i];showIdx[a.id]=i;
    const bgu=s.t==='photo'?(urls[s.path]||''):s.bg||countryBg;document.getElementById('sbg').style.backgroundImage=bgu?`url("${bgu.replace(/"/g,'%22')}")`:'none';
    st.innerHTML=s.t==='photo'?`<figure class="sph"><img src="${img(s.path)}" alt="${esc(s.cap||'Foto')}"><figcaption><span class="hand">${esc(s.cap||'')}</span><small>${esc(s.city)}</small></figcaption></figure>`
     :s.t==='list'?`<div class="slist"><p class="hand">${esc(s.city)}</p><h2>${esc(s.title)}</h2><ul>${s.items.map(x=>`<li><b>${esc(x.h)}</b>${x.s?`<span>${esc(x.s)}</span>`:''}${x.p?`<em>${esc(x.p)}</em>`:''}</li>`).join('')}</ul></div>`
     :`<div class="stitle st-${s.t}"><p class="hand">${s.t==='city'?esc(a.nombre):s.t==='end'?'Gracias por viajar':esc(a.continente||'')}</p><h1>${esc(s.title)}</h1><p>${esc(s.sub||'')}</p></div>`;
    document.getElementById('scount').textContent=`${i+1} / ${S.length}`;
    document.getElementById('sdots').innerHTML=`<i style="width:${((i+1)/S.length*100).toFixed(1)}%"></i>`};
  const go=d=>{i=(i+d+S.length)%S.length;draw()};
  document.getElementById('sPrev').onclick=()=>go(-1);document.getElementById('sNext').onclick=()=>go(1);
  const sE=document.getElementById('sEdit');if(sE)sE.onclick=()=>{editMode[a.id]=true;clearInterval(showTimer);render()};
  document.getElementById('sPlay').onclick=e=>{play=!play;e.target.textContent=play?'Pausar':'Reproducir';clearInterval(showTimer);if(play)showTimer=setInterval(()=>{if(!document.getElementById('stage'))return clearInterval(showTimer);go(1)},5000)};
  const sh=document.getElementById('show');sh.onkeydown=e=>{if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};
  let x0=null;sh.ontouchstart=e=>x0=e.touches[0].clientX;sh.ontouchend=e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)go(dx<0?1:-1);x0=null};
  document.getElementById('stage').onclick=e=>{if(e.target.closest('a,button'))return;const r=e.currentTarget.getBoundingClientRect();go(e.clientX<r.left+r.width/3?-1:1)};
  sh.focus({preventScroll:true});draw();
  wiki((K.temas[a.pais]||[a.pais])[0]).then(w=>{if(w?.big){countryBg=w.big;if(document.getElementById('stage'))draw()}});
}

/* ---------- diálogos ---------- */
function confirmDlg(q,yes,label){
  dlgForm.onsubmit=null;dlgForm.oninput=null;
  dlgForm.innerHTML=`<h3 style="font-size:22px">${esc(q)}</h3><div class="row"><button value="no">Cancelar</button><button class="pri" value="si">${label||'Sí, borrar'}</button></div>`;
  dlg.onclose=()=>{if(dlg.returnValue==='si')yes()};dlg.returnValue='';dlg.showModal();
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
