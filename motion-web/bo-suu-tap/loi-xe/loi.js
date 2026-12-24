'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], rm=matchMedia('(prefers-reduced-motion:reduce)');
const fmt=n=>n.toLocaleString('vi-VN')+' ₫';
const scale={S:{seat:440,base:1053},M:{seat:470,base:1085},L:{seat:510,base:1115}}, colors={ngoc:['Ngọc'],dado:['Đỏ đất'],den:['Than']};
let state={size:'M',color:'ngoc',battery:'360'}, forced=null, active=-1;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rig=$('#engineering-art'), drawing=$('#config-art'), track=$('.rig-track'), sticky=$('.rig'), follow=$('#follow'), tabs=$$('[data-part]');
const model=window.ProductModel, pins=$$('#rig-marks span');
const rigCanvas=$('#engineering-camera'), confCanvas=$('#config-camera'), angle=$('#bike-angle');
const rong=matchMedia('(min-width:901px) and (min-aspect-ratio:5/4)');
// Nền là ảnh chụp cùng con phố ở màn đầu; đường chân trời trong ảnh đi theo góc máy để xe đứng đúng trên mặt đường.
const nen=(o,at,az)=>{if(at){o.style.setProperty('--hz',(at.horizon*100).toFixed(2)+'%');o.style.setProperty('--dx',(Math.sin(az)*-2.6).toFixed(2)+'%');}};
document.body.classList.add('co-3d');
let rig3D=null,conf3D=null,rigStale=true;
const extras=()=>({rack:$('input[value="rack"]').checked,lock:$('input[value="lock"]').checked});
const base=()=>scale[state.size].base/1000;
// Three.js chỉ tải khi sắp cuộn tới; trước đó và khi máy không có WebGL thì ảnh tĩnh đứng thay.
let loading=null;
function load(){
 return loading||(loading=import('./xe-3d.js?v=2').then(({stage})=>{
  // Dựng từng cảnh một, để trang không khựng khi đang cuộn tới.
  const nghi=()=>new Promise(r=>setTimeout(r,60)),mau=()=>model.mesh({...state,...extras()});
  return (async()=>{
   const a=stage(rigCanvas);await nghi();a.set(model.mesh(state),state.color,base());await a.ready();rig3D=a;rigStale=true;last=-1;render();
   await nghi();const b=stage(confCanvas);await nghi();b.set(mau(),state.color,base());await b.ready();conf3D=b;draw();
  })();
 }).catch(()=>{document.body.classList.remove('co-3d');document.body.classList.add('no-3d');}));
}
if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();load();}},{rootMargin:'900px 0px'});o.observe(rig);o.observe(drawing);}else load();
const turn=a=>((a+180)%360+360)%360-180;
function configCamera(){
 const a=+angle.value;$('#bike-angle-out').value=(a>0?'+':'')+a+'°';angle.setAttribute('aria-valuetext',(a>0?'+':'')+a+' độ');
 const r=a*Math.PI/180;/* quay đầu xe về phía khách thì bánh gần to lên, lùi máy ra để bánh không chạm mép */
 const s=Math.sin(r)**2;nen(drawing,conf3D?.render({at:[-.01,.475,0],az:r,el:.15,span:2.08+.4*s+(base()-1.085)*1.2,tall:1.24+.3*s+(base()-1.085)*1.2},{},{ban:24*Math.PI/180}),r);
}
angle.oninput=configCamera;
let drag=null;
confCanvas.onpointerdown=e=>{if(e.button===0)drag={x:e.clientX,v:+angle.value,id:e.pointerId};};
confCanvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const d=e.clientX-drag.x;if(Math.abs(d)>5)confCanvas.setPointerCapture(drag.id);angle.value=Math.round(turn(drag.v-d*.45));configCamera();};
confCanvas.onpointerup=confCanvas.onpointercancel=()=>drag=null;
function draw(){
 rigStale=true;conf3D?.set(model.mesh({...state,...extras()}),state.color,base());
 const m=scale[state.size];$('#live-frame').textContent='Cỡ '+state.size+' · '+colors[state.color][0];$('#seat').textContent=m.seat+' mm';$('#base').textContent=m.base.toLocaleString('vi-VN')+' mm';$('#capacity').textContent=state.battery+' Wh';$('#total').textContent=fmt(total());last=-1;render();configCamera();
}
function total(){const x=extras();return 24900000+(state.battery==='480'?2400000:0)+(x.rack?720000:0)+(x.lock?450000:0);}
const read=['Khung liền','Pin tách từ ống chéo','Moay-ơ sau và đĩa phanh'];
function positionRig(t){
 const i=Math.min(2,Math.floor(t*3));
 if(rig3D){
  if(rigStale){rigStale=false;rig3D.set(model.mesh(state),state.color,base());}
  const goc=model.shot(t),at=rig3D.render(goc,model.shifts(t),rong.matches?{k:1.36,dx:.085,dy:-.085}:{});nen(rig,at,goc.az);
  const near=Math.abs(t-[0,.5,1][Math.round(t*2)])<.13;
  model.marks(state.size,state.battery,t)[Math.round(t*2)].forEach((m,k)=>{const el=pins[k];el.hidden=!at||!near;if(el.hidden)return;const [x,y]=at(m.p);el.textContent=m.t;el.className=m.x<0&&x*rig.clientWidth>el.offsetWidth+24?'left':'';el.style.left=(x*100).toFixed(2)+'%';el.style.top=(y*100).toFixed(2)+'%';});
 }
 if(i!==active){active=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));}
 $('#station').textContent='0'+(i+1)+' / 03';$('#tech-readout').textContent=read[i]+' · Cỡ '+state.size;
 $('#scene-progress').value=Math.round(t*100);
}
let tick=false,last=-1;function render(){
 tick=false;
 const bounds=track.getBoundingClientRect(), range=bounds.height-sticky.offsetHeight;
 const inset=parseFloat(getComputedStyle(sticky).top)||0;
 const n=rm.matches||range<2?0:clamp((inset-bounds.top)/range), t=forced===null?n:forced;
 const rect=rig.getBoundingClientRect();
 if((t!==last||rigStale)&&rect.bottom>=-180&&rect.top<=innerHeight+180){positionRig(t);last=t;}
}
function req(){if(!tick){tick=true;requestAnimationFrame(render);}}
addEventListener('scroll',req,{passive:true});
addEventListener('resize',()=>{last=-1;req();configCamera();});
rm.addEventListener?.('change',()=>{follow.hidden=true;forced=null;last=-1;req();});
if('ResizeObserver'in window){new ResizeObserver(()=>{last=-1;req();}).observe(rig);new ResizeObserver(configCamera).observe(drawing);}
tabs.forEach((b,i)=>b.onclick=()=>{forced=[0,.50,.99][i];follow.hidden=rm.matches||track.offsetHeight-sticky.offsetHeight<2;last=-1;render();});
follow.onclick=()=>{forced=null;follow.hidden=true;last=-1;render();};

for(const key of ['size','color','battery'])$$('[data-'+key+']').forEach(b=>b.onclick=()=>{
  state[key]=b.dataset[key];
  $$('[data-'+key+']').forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
  draw();
});
$$('input[name=extras]').forEach(i=>i.onchange=draw);
const km=$('#route-km'), path=$('#route-path');
function onRide(){
 const n=+km.value,i=n<3?0:n<9?1:2, label=['Phố','Ven sông','Ngõ'][i], spot=path.getPointAtLength(n/12*path.getTotalLength());
 $('#dot').setAttribute('cx',spot.x.toFixed(1));$('#dot').setAttribute('cy',spot.y.toFixed(1));$('#route-status').textContent=n.toLocaleString('vi-VN')+' km / '+label;
 $('#route-tip').textContent=['Khởi hành: ngồi thử, quay tay lái, bóp phanh ở chỗ vắng xe.','Đến dải ven sông: tìm quãng đường riêng cho xe đạp. Thử đổi mức trợ lực nếu bạn đang lái thử xe thật.','Về ngõ: giảm tốc ở góc khuất. Thử xuống xe và dắt bộ để cảm nhận trọng lượng.'][i];}
km.oninput=onRide;onRide();
const dlg=$('#summary'), summary=()=>['Lối R1 · Cỡ '+state.size,colors[state.color][0],state.battery+' Wh',...( extras().rack?['Giá chở đồ']:[] ),...( extras().lock?['Khóa chữ U']:[] ),fmt(total())].join(' · ');
$('#review').onclick=()=>{$('#summary-body').textContent=summary();$('#message').textContent='';dlg.showModal();};$('#close').onclick=()=>dlg.close();$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary());$('#message').textContent='Đã chép.';}catch{$('#message').textContent='Bạn có thể chọn và chép dòng cấu hình bên trên.';}};
draw();
