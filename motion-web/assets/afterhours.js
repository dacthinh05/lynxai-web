(()=>{
 'use strict';
 const C=window.SeasonCamera, story=document.querySelector('.ah-story'), stage=document.querySelector('.ah-stage');
 if(!C||!story||!stage)return;
 const art=stage.querySelector('.ah-art img'),light=stage.querySelector('.ah-light'),label=stage.querySelector('.ah-label'),fill=stage.querySelector('.ah-track i');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let start=0,len=1,raz=0,visible=true,prev=-1,part=-1;
 document.body.classList.add('ah-live');
 function paint(p){
  if(prev===p)return;
  prev=p;
  const pose=C.festival(p);
  art.style.transform=`translate3d(0,${-pose.ey.toFixed(3)}%,0) scale(${pose.scale.toFixed(4)})`;
  light.style.opacity=pose.rim.toFixed(3);
  light.style.setProperty('--beam',pose.beam.toFixed(2)+'%');
  fill.style.transform=`scaleX(${p.toFixed(3)})`;
  if(part!==pose.tick){part=pose.tick;label.textContent=C.beat[pose.tick];}
 }
 function scroll(){
  if(raz||!visible||document.hidden||reduce.matches)return;
  raz=requestAnimationFrame(()=>{raz=0;paint(C.clamp((scrollY-start)/len))});
 }
 function measure(){
  if(reduce.matches){paint(0);return;}
  start=story.getBoundingClientRect().top+scrollY;
  len=Math.max(1,story.offsetHeight-stage.offsetHeight);
  scroll();
 }
 addEventListener('scroll',scroll,{passive:true});addEventListener('resize',measure,{passive:true});reduce.addEventListener?.('change',measure);
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(story);
 if('IntersectionObserver' in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)scroll();}).observe(story);
 document.addEventListener('visibilitychange',scroll);
 measure();
})();
