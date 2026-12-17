(()=>{
 'use strict';
 const C=window.SeasonCamera;
 const board=document.querySelector('.rl-board');
 const controls=document.querySelector('.rl-actions');
 if(!board||!controls)return;
 const picks=[...board.querySelectorAll('.rl-pick')], dots=[...board.querySelectorAll('.rl-progress div')];
 const route=board.querySelector('#rl-route'), key=board.querySelector('.rl-card-key'), title=board.querySelector('.rl-selected');
 const next=controls.querySelector('.rl-next'), reset=controls.querySelector('.rl-reset'), status=board.querySelector('.rl-status');
 const log=document.querySelector('.rl-history ol');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), meter=board.querySelector('.rl-meter i');
 const defaults=['Kinh doanh','Vận hành','Sản phẩm'];
 let selected=0,phase=0,offset=0,travel=1,raf=0,inView=true;
 const note=s=>{const li=document.createElement('li');li.textContent=s;log.append(li)};
 const row=()=>picks[selected].querySelector('span').textContent;
 const id=()=>picks[selected].querySelector('small').textContent;
 function draw(){
  for(const [i,node] of picks.entries())node.setAttribute('aria-pressed',String(i===selected));
  for(const [i,node] of dots.entries())if(i===phase)node.setAttribute('aria-current','step');else node.removeAttribute('aria-current');
  route.disabled=phase>0;
  next.disabled=phase===2;
  next.textContent=['Phân tuyến','Đánh dấu đã xử lý','Đã hoàn tất'][phase];
  key.textContent=id()+' · Bản xem thử';
  title.textContent=row();
  status.textContent=['Chờ phân tuyến','Đã chuyển tới '+route.value,'Đã xử lý · '+route.value][phase];
 }
 picks.forEach((b,i)=>b.addEventListener('click',()=>{selected=i;phase=0;route.value=defaults[i];draw()}));
 next.addEventListener('click',()=>{
  if(phase===0){phase=1;note(id()+' → '+route.value+' · Đã phân tuyến');}
  else if(phase===1){phase=2;note(id()+' · Hoàn tất mô phỏng');}
  draw();
 });
 reset.addEventListener('click',()=>{selected=0;phase=0;route.value=defaults[0];log.replaceChildren();note('Bắt đầu phiên xem thử.');draw();picks[0].focus()});
 function paint(){
  raf=0;
  if(!C||reduce.matches||!inView)return;
  const x=C.clamp((scrollY-offset)/travel), q=C.relay(x);
  board.style.setProperty('--sweep',(-57+100*q.sweep).toFixed(2)+'%');
  meter.style.transform=`scaleX(${q.track.toFixed(3)})`;
 }
 function scroll(){if(!raf&&!reduce.matches&&inView&&!document.hidden)raf=requestAnimationFrame(paint)}
 function measure(){offset=Math.max(0,board.getBoundingClientRect().top+scrollY-innerHeight*.59);travel=Math.max(130,Math.min(board.offsetHeight*.92,innerHeight*.71));scroll()}
 controls.hidden=false;draw();measure();
 addEventListener('scroll',scroll,{passive:true});addEventListener('resize',measure,{passive:true});reduce.addEventListener?.('change',measure);
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(board);
 if('IntersectionObserver' in window)new IntersectionObserver(e=>{inView=e[0].isIntersecting;scroll()}).observe(board);
})();
