/* Relay: an original modeled sorting desk. The single ticket takes exactly the route
   selected by the simulation; the two viewports share geometry, never decisions. */
(() => {
 'use strict';
 const clamp=n=>Math.min(1,Math.max(0,n));
 const lerp=(p,a,b)=>a+(b-a)*p;
 const tpl='<div class="dispatch-orbit"><div class="dispatch-bed"><div class="dispatch-slab"></div><div class="dispatch-base"></div><div class="dispatch-led dispatch-rail-trunk"></div><div class="dispatch-led dispatch-upper"></div><div class="dispatch-led dispatch-lower"></div><div class="dispatch-bay dispatch-inbox"><b>01</b></div><div class="dispatch-bay dispatch-sort"><b>02</b></div><div class="dispatch-bay dispatch-w"><b>KHO</b></div><div class="dispatch-bay dispatch-s"><b>CSKH</b></div><div class="dispatch-carrier"><div class="dispatch-card"><b>RF–018</b><i></i><i></i><i></i></div></div></div></div>';
 function mount(scope,trial=false){
  const view=document.createElement('figure');view.className='dispatch-view'+(trial?' dispatch-trial':'');
  view.dataset.depth='0';view.dataset.branch='w';
  const label=document.createElement('figcaption');label.className='dispatch-caption';label.textContent='HỘP THƯ';
  const scene=document.createElement('div');scene.className='dispatch-space';scene.setAttribute('aria-hidden','true');scene.innerHTML=tpl;view.append(scene,label);scope.after(view);
  const card=scene.querySelector('.dispatch-carrier'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let actual=0,target=0,sign=-1,targetSign=-1,live=false,paused=false,raf=0,ts=0,arrival=!trial,branch='w',owned=false;
  function pose(at){
   const p=clamp(at), first=clamp(p/.49), last=clamp((p-.49)/.51);
   const slide=last*last*(3-2*last),x=lerp(first,13,52)+(last*38);
   const y=55+sign*(17*slide);
   const zi=6+Math.sin(Math.PI*first)*15+Math.sin(Math.PI*last)*19;
   const twist=sign*(Math.sin(Math.PI*last)*18)+Math.sin(Math.PI*first)*8;
   card.style.setProperty('--dx',x.toFixed(2)+'%');card.style.setProperty('--dy',y.toFixed(2)+'%');
   card.style.setProperty('--lift',zi.toFixed(1)+'px');card.style.setProperty('--twist',twist.toFixed(1)+'deg');
   view.dataset.depth=p.toFixed(3);view.dataset.branch=branch;view.dataset.station=p>.84?'closed':p>.31?'sort':'inbox';
   const text=p>.84?(branch==='w'?'KHO VẬN':'CHĂM SÓC KHÁCH HÀNG'):p>.31?'BÀN PHÂN TUYẾN':'HỘP THƯ';
   if(label.textContent!==text)label.textContent=text;
  }
  function start(){
   if(paused||reduced.matches||document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;ts=0;return;}
   if(live&&!raf&&(Math.abs(target-actual)>.001||Math.abs(sign-targetSign)>.001))raf=requestAnimationFrame(tick);
  }
  function tick(now){
   raf=0;const dt=ts?Math.min(40,now-ts):16;ts=now;
   if(paused||reduced.matches||!live||document.hidden){ts=0;return;}
   actual=lerp(1-Math.exp(-dt/(arrival?295:120)),actual,target);sign=lerp(1-Math.exp(-dt/110),sign,targetSign);
   if(Math.abs(target-actual)<.004){actual=target;ts=0;arrival=false;}if(Math.abs(sign-targetSign)<.004)sign=targetSign;
   pose(actual);start();
  }
  function move(p,key='w',instant=false){owned=true;branch=key;targetSign=key==='w'?-1:1;target=clamp(p);
   if(instant||paused||reduced.matches){actual=target;sign=targetSign;pose(actual);}else start();
  }
  function pause(p){paused=p;if(p&&raf){cancelAnimationFrame(raf);raf=0;ts=0;}if(!p)start();}
  const observer=new IntersectionObserver(([entry])=>{live=entry.isIntersecting;if(live&&!owned&&!trial&&!paused&&!reduced.matches){target=.235;start();}else if(live)start();else if(raf){cancelAnimationFrame(raf);raf=0;ts=0;}},{threshold:.2});
  observer.observe(view);
  document.addEventListener('visibilitychange',start);addEventListener('pageshow',start);
  reduced.addEventListener('change',()=>{if(reduced.matches){actual=target;sign=targetSign;pose(actual);}start();});
  pose(0);return {move,pause};
 }
 window.relayDispatchView=mount;
})();
