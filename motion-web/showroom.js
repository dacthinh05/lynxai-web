'use strict';
/* Plays the films on the shelf. Every card in view runs at once; a card that leaves stops, and one that is
   a screen away gives its film back. Uses ui/cardNodes/allowMotion from app.js. */
(()=>{
 const films=new Map(),near=new Set(),seen=new Map();
 const touch=matchMedia('(pointer:coarse)').matches;
 /* How many may run together. It drops by itself on a machine that cannot keep up. */
 let most=touch?6:24,raf=0,timer=0,speed=0,lastY=scrollY,lastT=0,loading=0;
 /* Until the visitor scrolls, only cards on screen fetch a film; the next rows wait behind their stills. */
 let moved=scrollY>0;

 cardNodes.forEach((card,id)=>{
  const v=$('video',card),f={card,v,on:false,ready:false,busy:false};
  films.set(card,f);
  v.addEventListener('canplay',()=>{f.ready=true;done(f);look();});
  v.addEventListener('error',()=>{if(v.hasAttribute('src')){f.dead=true;drop(f);}});
  /* The still leaves only once a frame of the film is really on screen. */
  v.addEventListener('playing',()=>{const show=()=>f.on&&card.classList.add('live');v.requestVideoFrameCallback?v.requestVideoFrameCallback(show):show();});
 });
 function done(f){if(f.busy){f.busy=false;loading--;}}
 function load(f){f.busy=true;loading++;f.v.preload='auto';f.v.src=f.v.dataset.src;}
 function stop(f){if(f.on){f.on=false;f.v.pause();}}
 function drop(f){
  stop(f);done(f);
  if(!f.v.hasAttribute('src'))return;
  f.v.removeAttribute('src');f.v.load();f.ready=false;f.card.classList.remove('live');
 }

 /* Decides which films run. Called when cards come and go, never on every scroll frame. */
 function look(){if(!raf)raf=requestAnimationFrame(settle);}
 function settle(){
  raf=0;
  const can=allowMotion()&&!document.hidden&&!ui.library.hidden,mid=innerHeight/2;
  const list=can?[...near].filter(c=>!c.hidden&&!films.get(c).dead).map(c=>{
   const b=c.getBoundingClientRect();
   return {f:films.get(c),part:seen.get(c)||0,off:Math.abs((b.top+b.bottom)/2-mid)};
  }).sort((a,b)=>(b.part>.02)-(a.part>.02)||a.off-b.off):[];
  const run=new Set(list.filter(x=>x.part>(x.f.on?.02:.2)).slice(0,most).map(x=>x.f));
  films.forEach(f=>{if(!run.has(f))stop(f);});
  /* New films start loading a few at a time and wait while the page is flying past. */
  const flying=performance.now()-lastT<120&&speed>2.4;
  if(!flying)for(const {f,part} of list){
   if(loading>=(part>.02?4:2))break;
   if(!f.v.hasAttribute('src')&&(run.has(f)||part<=.02&&moved))load(f);
  }
  run.forEach(f=>{if(f.ready&&!f.on){f.on=true;f.v.play().catch(()=>{f.on=false;});}});
  if(!can&&!allowMotion())films.forEach(drop);
  if(flying&&!timer)timer=setTimeout(()=>{timer=0;look();},130);
 }

 const nearby=new IntersectionObserver(list=>{
  for(const e of list)if(e.isIntersecting)near.add(e.target);else{near.delete(e.target);drop(films.get(e.target));}
  look();
 },{rootMargin:'45% 0px'});
 const inView=new IntersectionObserver(list=>{for(const e of list)seen.set(e.target,e.intersectionRatio);look();},{threshold:[0,.03,.21,.6]});
 films.forEach((f,card)=>{nearby.observe(card);inView.observe(card);});

 addEventListener('scroll',()=>{
  const now=performance.now(),dt=now-lastT;
  if(!moved){moved=true;look();}
  if(dt>8){speed=dt<200?Math.abs(scrollY-lastY)/dt:0;lastY=scrollY;lastT=now;}
 },{passive:true});
 document.addEventListener('visibilitychange',look);

 /* Every few seconds, watch one second of frames. Two bad ones in a row cut the number of films. */
 let bad=0;
 const slow=v=>{const q=v.getVideoPlaybackQuality?.();return q?[q.totalVideoFrames,q.droppedVideoFrames]:[0,0];};
 function check(){
  const run=[...films.values()].filter(f=>f.on);
  if(run.length<5||document.hidden){setTimeout(check,3000);return;}
  const from=run.map(f=>slow(f.v));let n=0,late=0,prev=0;const start=performance.now();
  requestAnimationFrame(function step(t){
   if(prev){n++;if(t-prev>34)late++;}
   prev=t;
   if(t-start<1000){requestAnimationFrame(step);return;}
   let total=0,lost=0;
   run.forEach((f,i)=>{if(!f.on)return;const q=slow(f.v);total+=Math.max(0,q[0]-from[i][0]);lost+=Math.max(0,q[1]-from[i][1]);});
   bad=late>n*.12||total>30&&lost>total*.25?bad+1:0;
   if(bad>1&&most>4){most=Math.max(4,Math.floor(Math.min(most,run.length)*.7));bad=0;look();}
   setTimeout(check,3000);
  });
 }
 setTimeout(check,4000);

 window.LynxShowroom={look,sync:look,open:()=>false,state:()=>({most,running:[...films.values()].filter(f=>f.on).length,loaded:[...films.values()].filter(f=>f.v.hasAttribute('src')).length})};

 /* Coming back lands where the visitor left. */
 const key='lynx-motion-scroll';
 addEventListener('pagehide',()=>{try{sessionStorage.setItem(key,String(active?oldY:scrollY));}catch{}});
 addEventListener('pageshow',look);
 try{
  const back=performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&!active?+sessionStorage.getItem(key)||0:0;
  if(back)scrollTo({top:back,behavior:'instant'});
 }catch{}
 look();
})();
