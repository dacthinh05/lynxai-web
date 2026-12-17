'use strict';
(()=>{
 const q=s=>document.querySelector(s),unit=q('[data-sequence]'),pin=q('.pin'),c=q('canvas'),g=c.getContext('2d',{alpha:false}),still=q('.shot img');
 if(!g)return;
 const desc=JSON.parse(q('#motion-data').textContent),title=q('#step-title'),copy=q('#step-copy'),num=q('#step-num'),meter=q('.shot-progress i'),pause=q('.camera-pause');
 const choices=[...document.querySelectorAll('[data-shot]')], reduced=matchMedia('(prefers-reduced-motion: reduce)'), small=matchMedia('(max-width: 680px)');
 const fixed=new URLSearchParams(location.search).get('motion')==='off', STOP=[0,.5,1];
 let enabled=false,paused=false,visible=false,requested=0,drawn=-1,raf=0,generation=0,w=832,h=468,key='d', fallback=-1;
 const cache=new Map();
 const clamp=p=>Math.max(0,Math.min(1,p));
 function assets(){key=small.matches||navigator.connection?.saveData?'s':'d'; w=key==='s'?480:832;h=key==='s'?270:468;c.width=w;c.height=h;generation++;cache.clear();drawn=-1;fallback=-1;c.classList.remove('ready');}
 function schedule(){if(!raf)raf=requestAnimationFrame(tick);}
 function load(group,urgent){
  if(group<0||group>10)return;
  let entry=cache.get(group);
  if(entry&&(!entry.failed||entry.attempt>=2||performance.now()<entry.again))return;
  if(!entry){entry={attempt:0};cache.set(group,entry);}
  entry.failed=false;entry.attempt++;
  const seed=generation,img=new Image();
  img.fetchPriority=urgent?'high':'low';img.decoding='async';
  img.onload=()=>{
   if(seed!==generation||cache.get(group)!==entry)return;
   entry.image=img;const center=Math.floor(requested/6);
   for(const k of cache.keys())if(Math.abs(k-center)>2)cache.delete(k);
   if(group===center)schedule();
  };
  img.onerror=()=>{
   if(seed!==generation||cache.get(group)!==entry)return;
   entry.failed=true;entry.again=performance.now()+550;
   if(group===Math.floor(requested/6))schedule();
   if(entry.attempt<2)setTimeout(()=>{
    if(seed===generation&&enabled&&visible&&!paused&&group===Math.floor(requested/6))schedule();
   },580);
  };
  img.src='media/'+key+'-'+group+'.webp'+(entry.attempt>1?'?retry=1':'');
 }
 function frame(p,i){requested=Math.round(60*p);let tile=Math.floor(requested/6),n=requested%6;
  if(drawn!==requested||!c.classList.contains('ready')){
   load(tile,true);const entry=cache.get(tile),im=entry?.image;
   if(im){g.drawImage(im,(n%3)*w,Math.floor(n/3)*h,w,h,0,0,w,h);drawn=requested;c.classList.add('ready');c.dataset.frame=String(drawn);delete c.dataset.fallback;fallback=-1;}
   else if(entry?.failed){
    if(fallback!==i){still.src='media/still-'+i+'.webp';fallback=i;}
    c.classList.remove('ready');c.dataset.fallback=String(i);delete c.dataset.frame;
   }
  }
  load(tile+1,false);load(tile-1,false);
 }
 function text(i){
  for(let n=0;n<choices.length;n++)choices[n].setAttribute('aria-pressed',String(i===n));
  title.textContent=desc.titles[i];copy.textContent=desc.copy[i];num.textContent='0'+(i+1)+' / 03';
  return i;
 }
 function staticShot(i){
  still.src='media/still-'+i+'.webp';c.classList.remove('ready');c.dataset.frame=String(Math.round(60*STOP[i]));text(i);meter.style.transform='scaleX('+STOP[i]+')';
 }
 function rise(){return parseFloat(getComputedStyle(pin).top)||q(desc.header).offsetHeight;}
 function depth(){return Math.max(1,unit.offsetHeight-pin.offsetHeight);}
 let previous=-1;
 function tick(){
  raf=0;if(!visible||!enabled||paused||document.hidden)return;
  const p=clamp((rise()-unit.getBoundingClientRect().top)/depth());
  const i=p<.29?0:p<.69?1:2;
  unit.dataset.progress=p.toFixed(3);frame(p,i);meter.style.transform='scaleX('+p+')';
  if(i!==previous)previous=text(i);
 }
 function mode(){
  const b=!fixed&&!reduced.matches;
  if(b!==enabled){enabled=b;paused=false;unit.dataset.scroll=enabled?'on':'off'; if(enabled){assets();schedule();}else staticShot(previous<0?0:previous);}
  pause.hidden=!enabled;pause.textContent=paused?'Phát tiếp':'Tạm dừng';
  q('#scroll-hint').textContent=enabled?desc.hint:'Chọn từng góc để xem ảnh tĩnh.';
 }
 pause.addEventListener('click',()=>{paused=!paused;mode();schedule();});
 choices.forEach((b,i)=>b.addEventListener('click',()=>{
  if(!enabled){previous=text(i);staticShot(i);return;}
  paused=false;mode();
  const target=scrollY+unit.getBoundingClientRect().top-rise()+STOP[i]*depth();
  scrollTo({top:target,behavior:'smooth'});
 }));
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)schedule();},{rootMargin:'300px 0px'}).observe(unit);
 else visible=true;
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 reduced.addEventListener('change',mode);small.addEventListener('change',()=>{if(enabled){assets();schedule();}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
 addEventListener('pageshow',schedule);
 previous=text(0);mode();if(!enabled)staticShot(0);
})();
