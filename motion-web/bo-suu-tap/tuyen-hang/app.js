'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const pref=matchMedia('(prefers-reduced-motion: reduce)'),stop=$('#motion'),proof=$('#scroll-world'),img=$('#proof-img');
let stopped=pref.matches,manualDetails=false,preloaded=false,pending=0,currentFrame=-1,currentBeat=-1;
const phases=[['A / CỔNG NHẬN','Đối chiếu lệnh kho & niêm phong.'],['B / DÃY LƯU BÃI','Phân lô ghép theo một lệnh vận chuyển.'],['C / BÀN GIAO','Rời bãi theo giờ kho đã chốt.']];
function playable(){
 stop.disabled=pref.matches;stop.textContent=pref.matches?'Giảm chuyển động đang bật':stopped?'Bật đổi góc khi cuộn':'Tắt đổi góc khi cuộn';
 stop.setAttribute('aria-pressed',String(stopped));

}
stop.addEventListener('click',()=>{stopped=!stopped;playable();if(!stopped){manualDetails=false;warm();schedule();}});
pref.addEventListener('change',()=>{stopped=pref.matches;playable();if(!stopped){warm();schedule();}});
document.addEventListener('visibilitychange',playable);
const file=n=>'yard-'+String(n).padStart(2,'0')+'.webp';
const shotCache=[];
function warm(){
 if(stopped||preloaded)return;preloaded=true;
 for(let k=0;k<17;k++){let i=new Image();i.decoding='async';i.src=file(k);shotCache.push(i);}
}
if('IntersectionObserver' in window){
 new IntersectionObserver(es=>{if(es[0].isIntersecting)warm();},{rootMargin:'150px 0px'}).observe(proof);
}else warm();
playable();
const dispatch=[
 ['Đã xác nhận','Đối chiếu lệnh kho và niêm phong tại cổng.'],
 ['Đang trung chuyển','Lô hàng ghép đã vào dãy B, chờ chuyển sang chuyến đi Hải Phòng.'],
 ['Dự kiến bàn giao','11:40 là giờ dự kiến tại Hải Phòng, chưa phải trạng thái đã giao.']
];
function frame(f,b){
 if(f!==currentFrame){img.src=file(f);currentFrame=f;}
 if(b!==currentBeat){currentBeat=b;const [label,copy]=dispatch[b];$('#dispatch-panel').dataset.beat=String(b);$('#dispatch-reading b').textContent=label;$('#dispatch-reading span').textContent=copy;$('#proof-id').textContent=phases[b][0];$('#proof-details').textContent=phases[b][1];$$('[data-phase]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.phase)===b)));}
}
function schedule(){if(pending)return;pending=requestAnimationFrame(()=>{pending=0;if(stopped)return;const r=proof.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight)return;
 if(manualDetails)return;
 const limit=Math.min(r.height*.6,Math.max(1,r.height-innerHeight*.30));
 const f=Math.max(0,Math.min(1,(innerHeight*.43-r.top)/limit));frame(Math.round(f*16),Math.min(2,Math.floor(f*3)));
 });}
document.addEventListener('wheel',()=>{if(manualDetails)manualDetails=false;},{passive:true});
document.addEventListener('touchmove',()=>{if(manualDetails)manualDetails=false;},{passive:true});
$$('[data-phase]').forEach(b=>b.addEventListener('click',()=>{manualDetails=true;const i=Number(b.dataset.phase);frame([0,8,16][i],i);}));
document.addEventListener('keydown',e=>{if(!e.target.matches('input,select,textarea,button')&&['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(e.key)) manualDetails=false;});
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
frame(0,0);
const routes={bn:{n:'Bắc Ninh → Hải Phòng',dist:120},bd:{n:'TP.HCM → Bình Dương',dist:45},ct:{n:'TP.HCM → Cần Thơ',dist:175}};
const quote=$('#quote'),pallet=$('#pallet'),route=$('#route'),slot=$('#slot'),group=$('input[value="group"]'),direct=$('input[value="direct"]');
const cash=new Intl.NumberFormat('vi-VN');const money=n=>cash.format(n)+' đ';
let current;
function recalc(){
 const n=Number(pallet.value),r=routes[route.value];group.disabled=n>8;if(group.disabled&&group.checked)direct.checked=true;
 const full=direct.checked,cargo=full?910000+r.dist*13200:n*(115000+r.dist*950),handling=n*35000,windowCost=slot.checked?180000:0,total=cargo+handling+windowCost;
 current={n,r,full,cargo,handling,windowCost,total};
 $('#pallet-out').value=n;$('#total').value=money(total);$('#km').textContent=r.dist+' km';$('#line').textContent=money(cargo);$('#handling').textContent=money(handling);$('#extra').textContent=money(windowCost);
 $('#range-note').textContent=n>8?'Hơn 8 pallet: bản thử chuyển sang nguyên xe.':full?'Tính theo một xe cho cả tuyến.':'Tính theo pallet ghép lô.';
}
quote.addEventListener('input',recalc);quote.addEventListener('change',recalc);quote.addEventListener('submit',e=>e.preventDefault());recalc();
$('#save-quote').addEventListener('click',()=>{
 const c=current,body=['TUYẾN HÀNG · DỰ TOÁN MINH HỌA',c.r.n+' | '+c.r.dist+' km quy ước','Hình thức: '+(c.full?'Nguyên xe':'Ghép lô')+' | '+c.n+' pallet','Vận chuyển: '+money(c.cargo),'Bốc dỡ: '+money(c.handling),'Giữ giờ kho: '+money(c.windowCost),'Tổng giả lập: '+money(c.total),'Giá minh họa / Bản mẫu, không thanh toán. Không phải báo giá. Không gồm thuế, bảo hiểm, cầu đường và chi phí chờ.'].join('\n');
 const u=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='tuyen-hang-du-toan-demo.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);$('#quote-feedback').textContent='Đã tạo tệp dự toán mẫu. Không gửi dữ liệu đi.';
});
const jobs={
 '029': ['Bắc Ninh → Hải Phòng · Đang trung chuyển',[['07:20','Xác nhận tại Bắc Ninh','6 pallet khô; kiện không chồng đã ghi riêng.'],['09:05','Tới dãy B','Đối chiếu mã niêm phong và chuyển sang hàng chờ.'],['11:40 (dự kiến)','Kho Hải Phòng','Khung nhận 11:30–13:30, chưa có biên bản.']]],
 '044': ['TP.HCM → Bình Dương · Đã giao',[['06:45','Nhận hàng tại TP.HCM','4 pallet đi ghép lô.'],['08:20','Rời điểm gom','Đủ 4 kiện, tài xế đã nhận giờ kho.'],['10:12','Kho Bình Dương đã đối chiếu','4/4 pallet; biên bản minh họa đã hoàn tất.']]],
 '108': ['TP.HCM → Cần Thơ · Chờ xác nhận',[['14:10','Tạo lệnh chuyến mẫu','10 pallet khô, nguyên xe.'],['15:10','Kho xác nhận giờ nhận','Giữ chỗ 17:00–19:00 cho ngày tiếp theo.'],['Đang chờ','Chưa lấy hàng','Giờ dự kiến chỉ xuất hiện khi phương tiện rời điểm nhận.']]]
};
function tracking(k){
 const x=jobs[k];$('#tracking-status').textContent=x[0];
 const line=$('#tracking-timeline');line.replaceChildren();
 for(const [time,title,note] of x[1]){const li=document.createElement('li'),t=document.createElement('time'),b=document.createElement('strong'),p=document.createElement('p');t.textContent=time;b.textContent=title;p.textContent=note;li.append(t,b,p);line.append(li);}
 $$('[data-shipment]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shipment===k)));
}
$$('[data-shipment]').forEach(b=>b.addEventListener('click',()=>tracking(b.dataset.shipment)));tracking('029');

