(() => {
  'use strict';
  const id=document.body.dataset.campaign;
  const config=window.CampaignPaths?.[id];
  const stage=document.querySelector('.stage');
  const story=document.querySelector('.journey');
  const label=document.querySelector('.scene-status p');
  const progress=document.querySelector('.scene-progress i');
  if(!config||!stage||!story||!label||!progress)return;
  const art=[...stage.querySelectorAll('.plate')];
  const lens=stage.querySelector('.scene-lens');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let top=0,dist=1,ambientFrame=0,ambientStart=0,raf=0,sceneInView=true,last=-1,index=-1;
  document.body.classList.add('ready');
  function paint(p){
    const q=config.pose(p);
    for(let i=0;i<art.length;i++){
      art[i].style.transform=`translate3d(${100*(q.drift[i]||0)}%,0,0) scale(${q.scales[i].toFixed(4)})`;
      if(i)art[i].style.opacity=q.alphas[i].toFixed(3);
    }
    if(lens){lens.style.opacity=q.lens.toFixed(3);if(q.sweep!=null)lens.style.setProperty('--shine',q.sweep.toFixed(2)+'%');}
    progress.style.transform=`scaleX(${p.toFixed(3)})`;
    if(index!==q.chapter){index=q.chapter;label.textContent=config.names[q.chapter];}
  }
  function calc(){
    if(reduce.matches){if(ambientFrame)cancelAnimationFrame(ambientFrame);ambientFrame=0;last=-1;paint(0);return}
    const rect=story.getBoundingClientRect();
    top=rect.top+scrollY;
    dist=Math.max(1,story.offsetHeight-stage.offsetHeight);
    onscroll();
  }
  function onscroll(){
    if(raf||reduce.matches||document.hidden||!sceneInView)return;
    raf=requestAnimationFrame(()=>{
      raf=0;
      const p=Math.max(0,Math.min(1,(scrollY-top)/dist));
      if(Math.abs(last-p)<.0015&&p!==0&&p!==1)return;
      if(ambientFrame&&p>.005){cancelAnimationFrame(ambientFrame);ambientFrame=0}
      last=p;paint(p);
    });
  }
  function greet(now){
    if(reduce.matches||document.hidden||!sceneInView||last>.005){ambientFrame=0;return}
    if(!ambientStart)ambientStart=now;
    const elapsed=now-ambientStart;
    const q=Math.min(elapsed/2100,1);
    if(lens){lens.style.opacity=(.02+Math.pow(Math.sin(q*Math.PI),1.4)*.27).toFixed(3);lens.style.setProperty('--shine',(-65+75*q).toFixed(2)+'%');}
    if(elapsed<2100)ambientFrame=requestAnimationFrame(greet);
    else ambientFrame=0;
  }
  addEventListener('resize',calc,{passive:true});
  addEventListener('scroll',onscroll,{passive:true});
  reduce.addEventListener?.('change',calc);
  if('ResizeObserver' in window)new ResizeObserver(calc).observe(story);
  if('IntersectionObserver' in window)new IntersectionObserver(e=>{sceneInView=e[0].isIntersecting;if(sceneInView)onscroll();},{threshold:0}).observe(story);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&ambientFrame){cancelAnimationFrame(ambientFrame);ambientFrame=0;}else onscroll()});
  calc();
  if(id==='afterlight'&&!reduce.matches&&scrollY===0)ambientFrame=requestAnimationFrame(greet);
})();
