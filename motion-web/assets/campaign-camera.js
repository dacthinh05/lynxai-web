/* Route-specific upgrade for the two archived projects. Does not affect Relay or Afterhours. */
(()=>{
 'use strict';
 const kind=document.body.dataset.campaign;
 const config={
  afterlight:{count:41,title:['01 / Kính hổ phách','02 / Vệt sáng qua kính','03 / Cổ chai và ánh phản chiếu'],cut:[.32,.69],x:p=>.711-.177*p},
  stillwild:{count:25,title:['01 / Lối vào trong sương','02 / Gian phòng đón sáng','03 / Hiên lúc chạng vạng'],cut:[.34,.71],x:()=>.55}
 }[kind];
 if(!config)return;
 const story=document.querySelector('.journey'),stage=story?.querySelector('.stage'),canvas=stage?.querySelector('.physical-camera');
 const status=stage?.querySelector('.scene-status p'),line=stage?.querySelector('.scene-progress i'),switcher=stage?.querySelector('[data-camera-photo]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const view=window.LynxPhysicalCamera?.(canvas,{url:new URL('../assets/'+kind+'-camera/',document.baseURI),count:config.count,position:config.x,portrait:true});
 if(!story||!stage||!status||!line||!switcher||!view)return;
 let raf=0,photo=false,active=true,prev=-1,progress=-1;
 story.classList.add('physical-camera-journey');
 switcher.hidden=false;
 function state(){
  const staticPhoto=photo||reduce.matches;
  story.classList.toggle('physical-camera-paused',staticPhoto);
  switcher.hidden=reduce.matches;
  switcher.setAttribute('aria-pressed',String(photo));
  switcher.textContent=photo?'Xem góc máy':'Ảnh gốc';
  const rect=story.getBoundingClientRect(),distance=Math.max(1,story.offsetHeight-stage.offsetHeight);
  const p=staticPhoto?0:Math.max(0,Math.min(1,-rect.top/distance));
  if(staticPhoto!==!active||Math.abs(p-progress)>.0001){
   active=!staticPhoto;progress=p;view.paint(p,active);line.style.transform='scaleX('+p.toFixed(3)+')';
   const n=p<config.cut[0]?0:p<config.cut[1]?1:2;
   if(n!==prev){status.textContent=config.title[n];prev=n;}
  }
 }
 function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(()=>{raf=0;state();});}
 switcher.addEventListener('click',()=>{photo=!photo;progress=-1;state();});
 const watches='IntersectionObserver'in window?new IntersectionObserver(e=>{view.visible(e[0].isIntersecting);if(e[0].isIntersecting)schedule();}):null;
 watches?.observe(story);
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 addEventListener('pageshow',schedule);document.addEventListener('visibilitychange',schedule);reduce.addEventListener?.('change',schedule);
 state();
})();

