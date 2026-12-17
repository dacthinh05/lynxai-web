(()=>{'use strict';
const $=id=>document.getElementById(id), view=$('viewer'), tour=$('mot-ngay'), pause=$('pause');
if(!view)return;
const steps=[...document.querySelectorAll('[data-step]')], keys=[...document.querySelectorAll('[data-to]')];
const titles=[['08:00','Hiên đón'],['10:30','Sân chơi'],['13:00','Phòng yên']];
const mq=matchMedia('(prefers-reduced-motion: reduce)');
let p=0,painted=-1,raf=0,frozen=mq.matches, pin=null;
const clamp=x=>Math.max(0,Math.min(1,x));
function paint(n){p=clamp(n); const i=p<.275?0:p<.755?1:2;view.style.setProperty('--p',p.toFixed(4));const a=clamp((p-.375)/.294),s=a*a*(3-2*a);view.style.setProperty('--zoom',(1.045+.085*Math.sin(Math.PI*p)**2+.027*p).toFixed(4));view.style.setProperty('--light',(1.04-.13*p).toFixed(3));view.style.setProperty('--window-light',clamp((p-.73)/.21).toFixed(3));view.style.setProperty('--toy-x',(53+31*s).toFixed(2));view.style.setProperty('--toy-y',(-11*Math.sin(Math.PI*a)).toFixed(2)+'px');view.style.setProperty('--toy-op',(Math.sin(Math.PI*a)**.85).toFixed(3));view.style.setProperty('--toy-roll',(s*340).toFixed(1)+'deg');if(i===painted)return;painted=i;view.dataset.beat=i;$('time').textContent=titles[i][0];$('place').textContent=titles[i][1];keys.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));}
function tick(){raf=0;if(frozen||pin!==null&&Math.abs(scrollY-pin)<6)return;pin=null;const r=tour.getBoundingClientRect(),g=innerWidth<=760?6:18;const travel=r.height-view.offsetHeight;paint(clamp((g-r.top)/Math.max(1,travel)));}
function queue(){if(!raf)raf=requestAnimationFrame(tick);}
function stop(v){frozen=v;pause.setAttribute('aria-pressed',String(v));pause.textContent=v?'Bật cảnh cuộn':'Tạm dừng cảnh cuộn';if(!v){pin=null;queue();}}
pause.addEventListener('click',()=>stop(!frozen));
keys.forEach(b=>b.addEventListener('click',()=>{
 const i=Number(b.dataset.to),n=[0,.54,.96][i];paint(n);
 if(!frozen){const r=tour.getBoundingClientRect(), travel=r.height-view.offsetHeight;scrollTo({top:scrollY+r.top+n*Math.max(1,travel)-(innerWidth<=760?6:18),behavior:'instant'});}
 pin=scrollY;
}));
mq.addEventListener('change',e=>stop(e.matches));
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);view.classList.add('ready');stop(frozen);paint(0);
const spec={day:['Gửi trong ngày',180000,'ngày','Nhận 08:00–10:00 · đón 16:30–18:30 mỗi ngày.'],porch:['Qua đêm · Hiên Nhỏ',320000,'đêm','Nhận từ 14:00 · trả trước 11:00 ngày cuối.'],quiet:['Qua đêm · Phòng Yên',390000,'đêm','Nhận từ 14:00 · trả trước 11:00 ngày cuối.']};
const money=n=>new Intl.NumberFormat('vi-VN').format(n)+' đ';
const plan=$('plan'),pets=$('pets'),len=$('length'),note=$('plan-note');
function render(){const [title,price,unit,time]=spec[plan.value];$('chosen').textContent=title;$('calc').textContent=pets.value+' bạn × '+len.value+' '+unit+' × '+money(price);$('total').textContent=money(pets.value*len.value*price);$('length-label').textContent=unit==='ngày'?'Số ngày':'Số đêm';$('arrive').textContent=time;note.hidden=true;return {title,unit,time};}
for(const x of [plan,pets,len])x.addEventListener('change',render);
document.querySelectorAll('[data-plan]').forEach(x=>x.addEventListener('click',()=>{if(spec[x.dataset.plan]){plan.value=x.dataset.plan;render();}}));
$('hold').addEventListener('click',()=>{const s=render();note.hidden=false;note.textContent='Lịch mẫu: '+s.title+' cho '+pets.value+' bạn trong '+len.value+' '+s.unit+'. '+s.time+' Chưa đặt chỗ.';});
render();
})();
