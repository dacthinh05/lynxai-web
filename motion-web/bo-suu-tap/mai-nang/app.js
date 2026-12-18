'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const pref=matchMedia('(prefers-reduced-motion: reduce)'),stop=$('#motion'),rip=$('#scroll-world'),img=$('#proof-img'),time=$('#time');
const frames=17, snapshots=[];let stopped=pref.matches,cached=false,manualView=false,raf=0,idx=-1,phase=-1;
const shade=[
 ['Bóng thấp buổi sáng','Mép mái và vườn có bóng dài; phần bị che thay đổi theo giờ.'],
 ['Góc nắng giữa ngày','Mặt mái nhận nhiều ánh sáng trong kịch bản này; hãy đối chiếu với giờ sử dụng điện.'],
 ['Bóng dịch về chiều','Bóng từ cây và mái phụ sang phía khác; không lấy một khung làm kết luận.']
];
function active(){
 stop.disabled=pref.matches;stop.setAttribute('aria-pressed',String(stopped));stop.textContent=pref.matches?'Giảm chuyển động đang bật':stopped?'Bật đổi giờ khi cuộn':'Tắt đổi giờ khi cuộn';
}
stop.addEventListener('click',()=>{stopped=!stopped;active();if(!stopped){manualView=false;if(view3D)warm();tick();}});
pref.addEventListener('change',()=>{stopped=pref.matches;active();if(!stopped){if(view3D)warm();tick();}});
document.addEventListener('visibilitychange',active);
function file(n){return 'roof-'+String(n).padStart(2,'0')+'.webp'}
function warm(){if(cached||stopped)return;cached=true;for(let k=0;k<frames;k++){const i=new Image();i.decoding='async';i.src=file(k);snapshots.push(i);}}
active();
const mode=$('#solar-mode'),compare=$('#solar-compare'),maps=$$('.systems-roof-map'),hourStamp=$('[data-solar-hour]');
let view3D=false;
function updatePlan(t){
 const reach=97+166*Math.abs(2*t-1),angle=(166-(t*54))*Math.PI/180,dx=reach*Math.cos(angle),dy=reach*Math.sin(angle),len=Math.hypot(dx,dy);
 const px=30*dy/len,py=-30*dx/len;
 const x=503,y=118,tipX=x+dx,tipY=y+dy;
 const outline=`M ${x-px*.54} ${y-py*.54} Q ${tipX-px} ${tipY-py} ${tipX-dx*.08} ${tipY-dy*.08} Q ${tipX+px} ${tipY+py} ${x+px*.54} ${y+py*.54} Z`;
 for(const m of maps){m.querySelector('[data-shade]').setAttribute('d',outline);const sun=m.querySelector('[data-map-sun]');sun.setAttribute('cx',503-80*Math.cos(angle));sun.setAttribute('cy',118-80*Math.sin(angle));}
}
mode.addEventListener('click',()=>{view3D=!view3D;compare.dataset.mode=view3D?'3d':'plan';mode.setAttribute('aria-pressed',String(view3D));mode.textContent=view3D?'Về sơ đồ cùng góc nhìn':'Xem phối cảnh 3D';img.hidden=!view3D;compare.querySelector('svg').toggleAttribute('hidden',view3D);if(view3D){img.src=file(Math.max(0,idx));warm();}});
function show(n){
 if(n===idx)return;idx=n;
 if(view3D)img.src=file(n);
 const hour=Math.floor(n/2)+8,t=n/16,hourText=String(hour).padStart(2,'0')+(n%2?':30':':00');
 time.value=n;time.setAttribute('aria-valuetext',hourText);$('#hour').textContent=hourText;hourStamp.textContent=hourText;updatePlan(t);
 const b=n<=5?0:n<=10?1:2;
 if(b!==phase){phase=b;$('#phase-title').textContent=shade[b][0];$('#phase-detail').textContent=shade[b][1];$$('[data-phase]').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.phase)===b)));}
 $('#sun-marker').setAttribute('cx',1+108*t);$('#sun-marker').setAttribute('cy',29-106*(1-t)*t);
}
function tick(){
 if(raf)return;
 raf=requestAnimationFrame(()=>{raf=0;if(stopped||manualView)return;const r=rip.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight)return;const p=Math.max(0,Math.min(1,(innerHeight*.47-r.top)/Math.max(1,r.height-innerHeight*.28)));
 show(Math.round(p*16));});
}
$$('[data-phase]').forEach(x=>x.addEventListener('click',()=>{manualView=true;show(Number(x.dataset.phase)*8);}));
time.addEventListener('input',()=>{manualView=true;show(Number(time.value));});
function resumeManual(e){if(e.target===time)return;manualView=false;}
document.addEventListener('wheel',resumeManual,{passive:true});document.addEventListener('touchmove',resumeManual,{passive:true});
document.addEventListener('keydown',e=>{if(!e.target.matches('input,select,textarea,button')&&['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(e.key)) manualView=false;});
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick,{passive:true});show(0);
const form=$('#solar-form'),fields={area:$('#area'),usage:$('#usage'),share:$('#share'),sun:$('#sun-yield'),budget:$('#budget'),value:$('#value')};
const numbers=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}),num=n=>numbers.format(n);
let last;
function calc(label){
 const a=Number(fields.area.value),u=Number(fields.usage.value),s=Number(fields.share.value),y=Number(fields.sun.value);
 const cap=Math.floor(Math.min(a/5,u*12/y,8)*10)/10, gen=Math.round(cap*y),direct=Math.min(u*12,Math.round(gen*s/100)), cost=fields.budget.valueAsNumber,price=fields.value.valueAsNumber;
 const optional=fields.budget.value!==''||fields.value.value!=='';
 const valid=cost>=1&&cost<=3000&&price>=100&&price<=20000&&direct>0;
 const yrs=valid?cost*1000000/(direct*price):null;
 last={a,u,s,y,cap,gen,direct,cost,price,yrs};
 $('#area-out').value=a;$('#usage-out').value=u;$('#share-out').value=s;$('#kwp').value=num(cap);
 $('#generation').textContent=num(gen)+' kWh/năm';$('#onsite').textContent=num(direct)+' kWh/năm';
 $('#payback').textContent=yrs!==null?'≈ '+num(yrs)+' năm':optional?'Kiểm tra hai số nhập':'Nhập hai giả định';
 if(label)$('#scenario-status').textContent=label;
}
form.addEventListener('input',()=>{calc('Đã tính lại theo kịch bản hiện tại.');});
form.addEventListener('change',()=>{calc('Đã tính lại theo kịch bản hiện tại.');});
form.addEventListener('submit',e=>e.preventDefault());
$$('[data-scenario]').forEach(btn=>btn.addEventListener('click',()=>{
 const day=btn.dataset.scenario==='day';fields.area.value=30;fields.usage.value=460;fields.sun.value=1250;fields.share.value=day?75:35;
 calc('Đã nạp kịch bản '+(day?'A · dùng điện ban ngày.':'B · dùng điện về tối.'));
 $('#chon-co').scrollIntoView({behavior:stopped?'instant':'smooth'});
 fields.area.focus({preventScroll:true});
}));
$('#download').addEventListener('click',()=>{
 const v=last,data=['MÁI NẮNG / KỊCH BẢN MINH HỌA','Mái hữu dụng: '+num(v.a)+' m²','Mức dùng: '+num(v.u)+' kWh/tháng','Tỷ lệ tự dùng: '+num(v.s)+'%','Suất phát giả định: '+num(v.y)+' kWh/kWp/năm','Cỡ hệ: '+num(v.cap)+' kWp','Sản lượng: '+num(v.gen)+' kWh/năm','Điện dùng trực tiếp: '+num(v.direct)+' kWh/năm'];
 if(v.yrs!==null)data.push('Chi phí đã nhập: '+num(v.cost)+' triệu đồng','Giá trị mỗi kWh tự dùng: '+num(v.price)+' đồng','Hoàn vốn đơn giản: '+num(v.yrs)+' năm');
 data.push('Bản mẫu không tư vấn tài chính, không cam kết sản lượng, không thanh toán. Không tính suy hao, bảo trì, lãi vay hoặc điện dư.');
 const a=document.createElement('a'),href=URL.createObjectURL(new Blob([data.join('\n')],{type:'text/plain;charset=utf-8'}));a.href=href;a.download='mai-nang-kich-ban-demo.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);$('#download-status').textContent='Đã tạo tệp kịch bản mẫu. Không gửi dữ liệu đi.';
});calc('');

