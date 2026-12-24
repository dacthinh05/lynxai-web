(() => {
  'use strict';
  // Navigation stays native: no click interception, overlays, timers
  // delaying hyperlinks, or custom browser-history/scroll storage.
  if (!document.body?.matches('.gp-page')) return;
  const routes=new Set(['','/kho-repo','/kho-skill','/tai-lieu','/bai-viet']);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const route=value=>{
    if (!value) return null;
    try {
      const u=new URL(value,location.href);
      return u.origin===location.origin ? u.pathname.replace(/\/index\.html$|\/$/,'') : null;
    } catch { return null; }
  };
  const ours=route(location.href);
  const allows=(entry,type)=>{
    const next=route(entry?.url);
    return !reduce.matches && type!=='traverse' && routes.has(ours) &&
      routes.has(next) && next!==ours && scrollY<innerHeight*.67;
  };
  function validate(e,entry,type) {
    const vt=e.viewTransition;
    if(!vt)return;
    // Some Chromium versions report unsupported destinations through rejected
    // native transition promises. Navigation itself has already succeeded.
    vt.ready.catch(()=>{});
    vt.finished.catch(()=>{});
    if(!allows(entry,type))vt.skipTransition();
  }
  addEventListener('pageswap',e=>validate(e,e.activation?.entry,e.activation?.navigationType));
  addEventListener('pagereveal',e=>{
    const a=window.navigation?.activation;
    validate(e,a?.from,a?.navigationType);
  });
})();
