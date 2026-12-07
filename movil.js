// Ajustes solo para las apps de Android e iOS (Capacitor). En la web no hace nada.
(function(){
  const C=window.Capacitor;
  if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  // Los correos de confirmación y de nueva contraseña abren la web publicada.
  window.MOVIL={web:'https://luisdarp26.github.io/album-de-viajes/',plataforma:C.getPlatform()};
  document.documentElement.classList.add('nativo','nativo-'+C.getPlatform());
  const vp=document.querySelector('meta[name=viewport]');
  if(vp)vp.content='width=device-width,initial-scale=1,viewport-fit=cover';

  // Enlaces externos (Wikipedia, mapas, «Cómo llegar»): se abren fuera de la app,
  // en el navegador o en la app de mapas, y el álbum queda donde estaba.
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    let u;try{u=new URL(a.href,location.href)}catch(_){return}
    if(u.origin===location.origin)return;
    e.preventDefault();
    const B=C.Plugins&&C.Plugins.Browser;
    if(B&&!/google\.[a-z.]+\/maps|maps\.apple|geo:/.test(u.href))B.open({url:u.href});
    else location.href=u.href; // Capacitor la abre fuera: app de mapas o navegador
  },true);

  // Botón «atrás» de Android: cierra la ventana abierta o vuelve a la pantalla anterior.
  const App=C.Plugins&&C.Plugins.App;
  if(App&&App.addListener)App.addListener('backButton',()=>{
    const d=[...document.querySelectorAll('dialog[open]')].pop();
    if(d){d.close();return}
    const h=location.hash.replace('#','');
    if(h&&h!=='inicio')history.back();else App.exitApp();
  });
})();
