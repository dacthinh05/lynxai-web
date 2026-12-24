(()=>{'use strict';
 const d=document, el=id=>d.getElementById(id), phase=d.querySelector('.flow'), story=d.querySelector('.relay-scroll');
 if(!phase||!story)return;
 d.documentElement.classList.add('js');
 const scenes=[
  ['MỚI NHẬN','Cửa hàng xin dời lịch giao từ thứ Ba sang thứ Năm, cùng khung giờ buổi sáng.','Hộp thư chung','09:04'],
  ['ĐÃ GIAO','Đơn chưa lên xe. Nhóm Kho vận kiểm tra chỗ trên chuyến sáng thứ Năm.','Kho vận','09:12'],
  ['ĐÃ XONG','Cửa hàng đã nhận xác nhận lịch mới: thứ Năm, 09:00–11:00.','Đã xác nhận','09:20']
 ];
 const buttons=Array.from(d.querySelectorAll('[data-jump]')), steps=Array.from(d.querySelectorAll('[data-step]'));
 const mq=matchMedia('(prefers-reduced-motion: reduce)'), toggle=el('motion');
 let i=0,paused=mq.matches,raf=0,manual=false;
 const build=typeof relayDispatchView==='function'?relayDispatchView:null;
 const realTrack=build&&build(phase.querySelector('.route-track'));
 if(realTrack)phase.classList.add('has-dispatch');
 const trialTrack=build&&build(el('status'),true);
 function show(j){
  i=j;phase.dataset.phase=j;buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));
  ['badge','ticket-note','ticket-owner','ticket-time'].forEach((id,k)=>{el(id).textContent=scenes[j][k];});
 }
 function follow(){
  raf=0;if(paused||manual)return;
  let j=0;const mark=innerHeight*(innerWidth<=800?.71:.55);for(let k=1;k<steps.length;k++)if(steps[k].getBoundingClientRect().top<mark)j=k;
  const r=story.getBoundingClientRect();phase.style.setProperty('--p',Math.max(0,Math.min(1,(mark-r.top)/(r.height||1))).toFixed(3));if(j!==i)show(j);
  const a=steps[0].getBoundingClientRect().top,b=steps[2].getBoundingClientRect().top;
  const p=Math.max(0,Math.min(1,(mark-a)/Math.max(1,b-a)));
  if(p>.015||scrollY>40)realTrack?.move(p,'w');
 }
 function queue(){if(!raf)raf=requestAnimationFrame(follow);}
 function pause(p){paused=p;phase.classList.toggle('paused',p);toggle.setAttribute('aria-pressed',String(p));toggle.disabled=mq.matches;toggle.textContent=mq.matches?'Đang giảm chuyển động':p?'Bật chuyển động':'Tạm dừng chuyển động';realTrack?.pause(p);trialTrack?.pause(p);if(!p)queue();}
 buttons.forEach(b=>b.addEventListener('click',()=>{manual=true;const j=Number(b.dataset.jump);show(j);realTrack?.move([.19,.49,.98][j],'w');}));
 toggle.addEventListener('click',()=>pause(!paused));mq.addEventListener('change',e=>pause(e.matches));
 const followUser=()=>{if(manual){manual=false;queue();}};
 // Native focus or an in-page smooth jump can scroll *after* the chapter click.
 // Keep the user's selected chapter until their own scroll input, not any scroll event.
 addEventListener('wheel',followUser,{passive:true});
 addEventListener('touchmove',followUser,{passive:true});
 addEventListener('keydown',e=>{
  const nav=['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '];
  if(!e.defaultPrevented&&nav.includes(e.key)&&(!['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))&&(e.key!==' '||!e.target?.closest('button,a,summary')))followUser();
 });
 addEventListener('pointerdown',e=>{if(e.clientX>=document.documentElement.clientWidth)followUser();},{passive:true});
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);show(0);pause(paused);
 const states={
  w:['Chuyển cho Kho vận','Đơn còn ở kho. Mai kiểm tra chỗ trên chuyến sáng thứ Năm.','Xác nhận lịch mới','Mai ghi nhận cửa hàng đã đồng ý khung 09:00–11:00.','Xác nhận và đóng phiếu'],
  s:['Chuyển cho Chăm sóc khách hàng','Chưa có chỗ trên chuyến sáng. Khánh nhận yêu cầu gọi lại.','Đã gọi lại cửa hàng','Khánh ghi nhận cửa hàng chọn khung 14:00–16:00 vì chuyến sáng đã đầy.','Ghi nhận kết quả gọi']
 };
 const btn=el('assign'),reset=el('reset'),log=el('log'),sel=el('owner'),status=el('status');
 let phaseN=0,key='w';
 function logEvent(t,heading,context){
   const li=d.createElement('li'),time=d.createElement('time'),box=d.createElement('div'),name=d.createElement('strong'),p=d.createElement('p');
   time.textContent=t;name.textContent=heading;p.textContent=context;box.append(name,p);li.append(time,box);log.append(li);
 }
 el('form').addEventListener('submit',e=>e.preventDefault());
 btn.addEventListener('click',()=>{
  if(phaseN===0){
   key=sel.value;const st=states[key];
   logEvent('09:12',st[0],st[1]);sel.disabled=true;phaseN=1;trialTrack?.move(.66,key);
   status.textContent='Đã giao cho '+(key==='w'?'Kho vận.':'Chăm sóc khách hàng.');
   btn.textContent=st[4];
  }else if(phaseN===1){
   const st=states[key];
   logEvent(key==='w'?'09:20':'09:28',st[2],st[3]);status.textContent='RF-018 đã đóng. Nhật ký có đủ ba chặng.';
   phaseN=2;trialTrack?.move(1,key);btn.textContent='Đã đóng phiếu';btn.disabled=true;reset.focus();
  }
 });
 reset.addEventListener('click',()=>{
   Array.from(log.children).slice(1).forEach(e=>e.remove());phaseN=0;trialTrack?.move(0,'w');sel.disabled=false;sel.value='w';btn.disabled=false;btn.textContent='Giao phiếu →';status.textContent='Đang chờ giao phiếu.';sel.focus();
 });
})();
