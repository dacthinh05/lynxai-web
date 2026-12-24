'use strict';
const qs=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], rm=matchMedia('(prefers-reduced-motion: reduce)');
// Ba ảnh cận, đổi theo điểm đang chọn.
const picks=all('[data-shot]'), shots=all('#can-canh img');
picks.forEach((b,i)=>b.onclick=()=>{picks.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));shots.forEach((x,j)=>x.classList.toggle('dang-xem',i===j));});

const defs={frame:{man:['Mận'],reu:['Rêu'],than:['Than']},lens:{trong:['Tròng trong',0],ghi:['Ghi khói',250000],mat:['Mật ong',250000]},size:{S:[131,'Mắt 49 · cầu 18 · càng 140 mm'],M:[138,'Mắt 52 · cầu 19 · càng 145 mm']}};
const state={frame:'man',lens:'trong',size:'M'}, fmt=n=>n.toLocaleString('vi-VN')+' ₫';
const amount=()=>1850000+defs.lens[state.lens][1];
function redraw(){for(const k of Object.keys(state))all('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]===state[k])));
 qs('#spec').textContent=defs.size[state.size][1];qs('#total').textContent=fmt(amount());orbit();}
for(const k of Object.keys(state))all('[data-'+k+']').forEach(b=>b.onclick=()=>{state[k]=b.dataset[k];redraw();});
// Phòng thử: mỗi màu gọng và tròng có 17 ảnh, từ -32 tới +32 độ.
const slider=qs('#orbit'), stage=qs('#lens-stage'), shown=qs('#lab-image'), cache=new Map();
const file=n=>'./xoay/'+state.frame+'-'+state.lens+'-'+String(n).padStart(2,'0')+'.webp';
function picture(src){let im=cache.get(src);if(!im){im=new Image();im.src=src;cache.set(src,im);}return im;}
function preload(){for(let n=0;n<17;n++)picture(file(n));}
let ready=false;
function orbit(){
 const a=+slider.value,src=file(Math.round((a+32)/4)),im=picture(src);
 qs('#angle-label').textContent=(a>0?'+':a<0?'−':'')+Math.abs(a)+'°';slider.setAttribute('aria-valuetext',a+' độ');
 qs('#lab-name').textContent='Mạch 02 · '+defs.frame[state.frame][0]+' · '+defs.lens[state.lens][0];
 shown.alt='Gọng Mạch 02 màu '+defs.frame[state.frame][0].toLowerCase()+', '+defs.lens[state.lens][0].toLowerCase();
 stage.dataset.want=src;const put=()=>{if(stage.dataset.want===src)shown.src=src;};
 if(im.complete)put();else im.onload=put;
 stage.dataset.size=state.size;if(ready)preload();
}
slider.oninput=orbit;
if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();ready=true;preload();}},{rootMargin:'300px 0px'});o.observe(stage);}else ready=true;
let drag=null;
stage.onpointerdown=e=>{if(e.button===0)drag={x:e.clientX,value:+slider.value,id:e.pointerId};};
stage.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const d=e.clientX-drag.x;if(Math.abs(d)>6)stage.setPointerCapture(drag.id);slider.value=Math.max(-32,Math.min(32,drag.value-d/7));orbit();};
stage.onpointerup=stage.onpointercancel=()=>drag=null;
const fit=qs('#width'), suggestion=()=>+fit.value<135?'S':'M';
function measure(){const s=suggestion();qs('#width-n').textContent=fit.value+' mm';qs('#fit-answer').textContent='Cỡ '+s+' ('+defs.size[s][0]+' mm) gần số đo này hơn.';}
fit.oninput=measure;measure();qs('#apply-fit').onclick=()=>{state.size=suggestion();redraw();qs('#tuy-chon').scrollIntoView({behavior:rm.matches?'instant':'smooth'});qs('[data-size="'+state.size+'"]').focus({preventScroll:true});};
const dialog=qs('#receipt'), summary=()=>['Mạch 02 · '+defs.frame[state.frame][0],defs.lens[state.lens][0],'Cỡ '+state.size+' ('+defs.size[state.size][0]+' mm)',fmt(amount())].join(' · ');
qs('#save').onclick=()=>{qs('#receipt-text').textContent=summary();qs('#notice').textContent='';dialog.showModal();};
qs('#close').onclick=()=>dialog.close();qs('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary());qs('#notice').textContent='Đã chép.';}catch{qs('#notice').textContent='Bạn có thể chọn và chép dòng cấu hình bên trên.';}};
redraw();
