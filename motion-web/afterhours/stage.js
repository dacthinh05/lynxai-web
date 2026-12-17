(()=>{'use strict';
 const stage=document.querySelector('.stage'),beats=Array.from(document.querySelectorAll('.beat')),story=document.querySelector('.screening');
 if(!stage||beats.length!==3)return;document.documentElement.classList.add('js');
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const script=[['20:00','Mở cửa','Sảnh · Đèn chỉ đường'],['21:00','Hạ đèn','Sàn chính · Ánh tím'],['22:15','Vòng đèn sáng','Sàn chính · Màu hồng']];
 const el=(id)=>document.getElementById(id), btn=el('motion');
 let paused=mq.matches,state=0,pending=false,overrideY=null;
 const clamp=(n)=>Math.max(0,Math.min(1,n));
 function reveal(i){
  state=i;stage.dataset.scene=i;
  el('scene-time').textContent=script[i][0];el('scene-copy').textContent=script[i][1];el('scene-note').textContent=script[i][2];el('frame-no').textContent='0'+(i+1)+' / 03';
  beats.forEach((b,j)=>b.classList.toggle('active',i===j));
 }
 function check(){
   pending=false;if(paused)return;if(overrideY!==null&&Math.abs(scrollY-overrideY)<4)return;overrideY=null;
   const focus=innerHeight*(innerWidth<=800?.74:.55);let i=0;
   for(let j=1;j<beats.length;j++)if(beats[j].getBoundingClientRect().top<focus)i=j;
   const rect=story.getBoundingClientRect();
   stage.style.setProperty('--p',clamp((focus-rect.top)/(rect.height||1)).toFixed(3));
   if(i!==state)reveal(i);
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(check);}}
 function pause(p){paused=p;stage.classList.toggle('paused',p);btn.setAttribute('aria-pressed',String(p));btn.textContent=p?'▶ Bật chuyển động':'⏸ Tạm dừng chuyển động';if(!p)queue();}
 btn.addEventListener('click',()=>pause(!paused));
 document.querySelectorAll('[data-show]').forEach(b=>b.addEventListener('click',()=>{
  const i=Number(b.dataset.show);
  reveal(i);stage.style.setProperty('--p',String(i/2));beats[i].scrollIntoView({behavior:'instant',block:'start'});overrideY=scrollY;
 }));
 mq.addEventListener('change',e=>pause(e.matches));
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
 reveal(0);pause(paused);
})();
