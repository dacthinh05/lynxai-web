(()=>{'use strict';
const by=id=>document.getElementById(id),hall=by('hall'),scope=by('tour'),display=by('scene'),pause=by('motion');if(!hall||!window.QuangScene)return;
const mq=matchMedia('(prefers-reduced-motion: reduce)'), buttons=[...document.querySelectorAll('[data-stop]')],labels=[['01 · ĐỒNG','Quầng đồng'],['02 · KÍNH MỜ','Màn kính'],['03 · LĂNG KÍNH','Vệt sáng tách màu']];
let disabled=mq.matches,j=-1,last=-1,frame=0,pin=null;
const clamp=n=>Math.max(0,Math.min(1,n));
function paint(t){
 t=clamp(t);const i=t<.34?0:t<.68?1:2,at=Math.round((.075+t*.784)*180);
 if(at!==last){last=at;display.innerHTML=window.QuangScene.frame(at/180,1024,580).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ');}
 if(i!==j){
  j=i;by('counter').textContent='0'+(i+1)+' / 03';by('material').textContent=labels[i][0];by('room').textContent=labels[i][1];
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 }
 hall.style.setProperty('--pc',String(t));
}
function update(){
 frame=0;if(disabled||pin!==null&&Math.abs(scrollY-pin)<7)return;pin=null;
 const r=scope.getBoundingClientRect();const travel=Math.max(1,r.height-hall.offsetHeight);
 paint(clamp(-r.top/travel));
}
function queue(){if(!frame)frame=requestAnimationFrame(update);}
function set(v){disabled=v;pause.setAttribute('aria-pressed',String(v));pause.textContent=v?'Bật cảnh cuộn':'Tạm dừng cảnh cuộn';if(!v){pin=null;queue();}}
pause.addEventListener('click',()=>set(!disabled));
buttons.forEach(b=>b.addEventListener('click',()=>{
 const i=Number(b.dataset.stop),p=[.19,.50,.92][i];paint(p);
 if(!disabled){const r=scope.getBoundingClientRect();scrollTo({top:scrollY+r.top+p*Math.max(1,r.height-hall.offsetHeight),behavior:'instant'});}
 pin=scrollY;
}));
mq.addEventListener('change',e=>set(e.matches));
addEventListener('resize',queue);addEventListener('scroll',queue,{passive:true});hall.classList.add('ready');set(disabled);paint(0);
const works=[['01 / DÂY ĐỒNG','Quầng Đồng','15 vòng dây căng lệch nhau. Dưới ánh sáng xiên, từng vòng hiện thành một nét mảnh.','Dây đồng · đường kính mô hình 130 cm'],
['02 / KÍNH MỜ','Màn kính','Khi quay về phía hẹp của kính, khoảng cách giữa sáu cạnh dần hiện rõ. Từ mặt trước, các lớp gần như nhập làm một.','Kính nhám · 96 × 30 × 165 cm'],
['03 / KHỐI LĂNG KÍNH','Vệt sáng tách màu','Xoay khối để thấy hai mặt phản xạ đổi vị trí. Chú ý màu ở cạnh dưới trước khi nhìn vệt sáng trên sàn.','Nhựa trong · 115 × 61 × 160 cm']];
const object=by('object-visual'),angle=by('angle'),options=[...document.querySelectorAll('[data-object]')];let part=0;
function objectRender(){
 const t=Number(angle.value),p=(t+65)/130,n=works[part], rad=t*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad);
 const a=(x,y,z)=>[290+x*cs+z*sn,161+y+(x*sn-z*cs)*.24];
 const pts=arr=>arr.map(v=>a(...v).map(k=>k.toFixed(1)).join(',')).join(' ');
 const pg=(arr,fill,o=1)=>'<polygon points="'+pts(arr)+'" fill="'+fill+'" opacity="'+o+'"/>';
 const pl=(arr,c,w=1)=>'<polyline points="'+pts(arr)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 350"><defs><radialGradient id="shade"><stop stop-color="#080e0e" stop-opacity=".62"/><stop offset="1" stop-color="#121414" stop-opacity="0"/></radialGradient></defs><ellipse cx="290" cy="276" rx="185" ry="35" fill="url(#shade)"/>';
 if(part===0){
  for(let j=0;j<15;j++){const arr=Array.from({length:72},(_,i)=>{const y=i*2*Math.PI/71;return [Math.cos(y)*(82+8*Math.sin(j*.46))+(j-7)*4,Math.sin(y)*89+Math.sin(2*y)*9,6*(j-7)+17*Math.sin(y+.5)];});svg+=pl(arr,['#f3bd86','#a36848','#dc8d57'][j%3],2.1);}
 }else if(part===1){
  for(let j=0;j<6;j++){const x=j*14-58,z=(j-2.5)*26,y=-91+j*5;
   const vs=[[x,-12,z],[x+106,-12,z+25],[x+106,y,z+25],[x,y-12,z]];
   vs[0][1]=92;vs[1][1]=92;
   svg+=pg(vs,['#9be8db','#9dd4b9','#d3ffda'][j%3],.22)+pl([...vs,vs[0]],'#d5fff3',1.3);
  }
 }else{
  const v=[[-94,92,-26],[76,92,-54],[22,-104,-2]],v2=[[-86,84,42],[76,84,13],[23,-90,65]];
  svg+=pg(v2,'#d995da',.44)+pg([v[0],v2[0],v2[2],v[2]],'#80c9df',.44)+pg([v[1],v[2],v2[2],v2[1]],'#eccd93',.50)+pg(v,'#ac9fce',.41)+pl([...v,v[0]],'#eed2f4',1.8)+pl([...v2,v2[0]],'#d0d0f7',1.6);
  for(let k=0;k<6;k++)svg+=pg([[39+3*k,22,6],[41+3*k,29,6],[90+11*k,93,-45-2*k],[81+11*k,93,-49-2*k]],['#e6a296','#e5c584','#a9d6a2','#a4d7d1','#a6b3e3','#e8aac0'][k],.45);
 }
 object.innerHTML=svg+'</svg>';by('object-tag').textContent=n[0];by('object-name').textContent=n[1];by('object-copy').textContent=n[2];by('object-meta').textContent=n[3];by('angle-tag').textContent=by('angle-out').textContent=t+'°';
 options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===part)));
}
options.forEach(b=>b.addEventListener('click',()=>{part=Number(b.dataset.object);angle.value='0';objectRender();}));
angle.addEventListener('input',objectRender);objectRender();
const day=by('day'),slot=by('slot'),route=by('route'),out=by('visit');
function plan(confirm=false){
 const start=slot.value,[h,m]=start.split(':').map(Number),slow=route.value==='slow',end=h*60+m+(slow?40:20);
 const e=String(Math.floor(end/60)).padStart(2,'0')+':'+String(end%60).padStart(2,'0');
 out.textContent=day.value+' · '+start+'–'+e+' · '+(slow?'Đồng 12 phút, kính 14 phút, lăng kính 14 phút.':'Đồng 6 phút, kính 7 phút, lăng kính 7 phút.')+(confirm?' Đây là lịch mẫu, chưa giữ lượt.':'');
}
[day,slot,route].forEach(s=>s.addEventListener('change',()=>plan()));by('show-plan').addEventListener('click',()=>plan(true));plan();
})();
