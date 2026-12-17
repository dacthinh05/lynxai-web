(()=>{'use strict';
 const stage=document.querySelector('.stage'),beats=Array.from(document.querySelectorAll('.beat')),story=document.querySelector('.screening');
 if(!stage||beats.length!==3)return;
 document.documentElement.classList.add('js');
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const script=[['20:00','Mở cửa','Sảnh · Đèn chỉ đường'],['21:00','Hạ đèn','Sàn chính · Ánh tím'],['22:15','Vòng đèn sáng','Sàn chính · Màu hồng']];
 const el=(id)=>document.getElementById(id), btn=el('motion'),views=[...stage.querySelectorAll('[data-view]')], lib=window.LynxArchiveDepth, canvas=el('stage-world'),paint=lib?.fit(canvas);
 const art=stage.querySelector('.art');
 const clamp=(n)=>Math.max(0,Math.min(1,n));
 let paused=mq.matches,scheduled=0,manual=null,state=-1,cam=0,subject=0,last=0,visible=true,started=false;
 function reveal(i){
  state=i;stage.dataset.scene=i;
  el('scene-time').textContent=script[i][0];el('scene-copy').textContent=script[i][1];el('scene-note').textContent=script[i][2];el('frame-no').textContent='0'+(i+1)+' / 03';
  beats.forEach((b,j)=>b.classList.toggle('active',i===j));
  views.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 }
 function queue(){if(!scheduled)scheduled=requestAnimationFrame(check);}
 function check(now){
  scheduled=0;if(document.hidden||!visible)return;
  if(!paused&&last&&now-last<40){queue();return;}
  const dt=last?Math.min(90,now-last):0;last=now;
  if(!paused)subject+=dt/1000;
  const top=beats[0].getBoundingClientRect().top,end=beats[2].getBoundingClientRect().top;
  const start=Math.max(0,story.getBoundingClientRect().top+scrollY-Math.min(200,innerHeight*.25));
  const auto=clamp((scrollY-start)/Math.max(82,end-top));
  const target=manual===null?(paused?cam:auto):[0,.50,1][manual];
  cam=paused||Math.abs(target-cam)<.004?target:cam+(target-cam)*.19;
  stage.style.setProperty('--p',cam.toFixed(3));stage.dataset.camera=cam.toFixed(3);
  const next=manual??(target<.31?0:target<.75?1:2);if(next!==state)reveal(next);
  if(paint&&(!mq.matches||started)){
   if(paint((g,w,h)=>lib.after(g,w,h,cam,subject,next,art))){stage.classList.add('depth-ready');stage.dataset.subject=subject.toFixed(2);}
  }
  if(!paused)queue();
 }
 function pause(p){
  if(p)manual=null;paused=p;stage.classList.toggle('paused',p);btn.setAttribute('aria-pressed',String(p));btn.textContent=p?'▶ Bật chuyển động':'⏸ Tạm dừng chuyển động';
  queue();
 }
 function choose(i,jump){
  started=true;manual=i;reveal(i);
  if(jump)beats[i].scrollIntoView({behavior:'instant',block:'start'});
  queue();
 }
 views.forEach((b,i)=>b.addEventListener('click',()=>choose(i,false)));
 document.querySelectorAll('[data-show]').forEach(b=>b.addEventListener('click',()=>choose(Number(b.dataset.show),true)));
 btn.addEventListener('click',()=>{started=true;pause(!paused);});
 mq.addEventListener('change',e=>{if(e.matches){started=false;stage.classList.remove('depth-ready');}pause(e.matches)});
 const release=()=>{manual=null;queue();};
 addEventListener('wheel',release,{passive:true});addEventListener('touchmove',release,{passive:true});
 addEventListener('keydown',e=>{if(/^(PageDown|PageUp|Home|End|ArrowDown|ArrowUp)$/.test(e.key)&&!e.target.closest('input,textarea,[contenteditable]'))release();});
 addEventListener('pointerdown',e=>{if(e.clientX>=document.documentElement.clientWidth-3)release();},{passive:true});
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});document.addEventListener('visibilitychange',()=>{last=0;queue();});art?.addEventListener('load',queue,{once:true});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){last=0;queue();}},{rootMargin:'32px'}).observe(stage);
 reveal(0);pause(paused);
})();
