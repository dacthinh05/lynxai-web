'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], rm=matchMedia('(prefers-reduced-motion:reduce)');
const fmt=n=>n.toLocaleString('vi-VN')+' ₫';
const scale={S:{seat:440,base:1053,y:218,x:620},M:{seat:470,base:1085,y:196,x:647},L:{seat:510,base:1115,y:171,x:672}}, colors={ngoc:['Ngọc','#8fd0c3'],dado:['Đỏ đất','#c09589'],den:['Than','#6d7989']};
let state={size:'M',color:'ngoc',battery:'360'}, forced=null, active=-1;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function wheel(x,which){
 let spokes='';for(let i=0;i<24;i++){const a=i*Math.PI/12, q=i%2?7:-7;spokes+='<path d="M'+q+' 0 '+(96*Math.cos(a)).toFixed(2)+' '+(96*Math.sin(a)).toFixed(2)+'"/>';}
 return '<g class="wheel '+which+'" transform="translate('+x+' 358)"><circle r="108" fill="#131a25" stroke="#54616c" stroke-width="3"/><circle r="101.5" stroke="#1a262b" stroke-width="9"/><circle r="96" stroke="#abb7b9" stroke-width="2.5"/><g opacity=".67" stroke="#a6bec5" stroke-width=".9">'+spokes+'</g><circle r="'+(which==='rear'?19:9)+'" fill="#253d43" stroke="#9cbfb6" stroke-width="1.5"/><circle r="5" fill="#d5e0d9"/></g>';
}
function product(selected,tag){
 const m=scale[selected.size], x=m.x, seat=m.y, color=colors[selected.color][1], isB=selected.battery==='480';
 const frontX=x-105, headX=frontX-4, headY=195, lowerX=x-74, lowerY=246;
 let gradient='frame-'+tag, battery='battery-'+tag;
 const track=selected.rack?'<path d="M150 246h152m-114 5 18 108m57-105-57 105" stroke="#a6b5b8" stroke-width="7" stroke-linecap="round"/>':'';
 const lock=selected.lock?'<path d="M390 255v-36a17 17 0 0134 0v36m-29 0h26" stroke="#eead61" stroke-width="6"/>':'';
 return `<svg viewBox="0 0 860 490" role="img" aria-label="Hình dựng xe đạp trợ lực R1, cỡ ${selected.size} màu ${colors[selected.color][0]}">
 <defs><linearGradient id="${gradient}" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#e4fff0"/><stop offset=".25" stop-color="${color}"/><stop offset=".73" stop-color="${color}"/><stop offset="1" stop-color="#325359"/></linearGradient><linearGradient id="${battery}" x2=".8" y2="1"><stop stop-color="#c0fad9"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="#446860"/></linearGradient></defs>
 <g class="camera" fill="none">
 <path d="M78 469H788" stroke="#a3e3d75c" stroke-width="1" stroke-dasharray="5 7"/><ellipse cx="414" cy="467" rx="318" ry="8" fill="#070e1252"/>
 ${wheel(206,'rear')}${wheel(x,'front')}${track}
 <g stroke="url(#${gradient})" stroke-linecap="round" stroke-linejoin="round">
 <path d="M206 358 ${m.y===171?353:362} ${seat+10} 401 382ZM206 355 401 382" stroke-width="12"/>
 <path d="M361 ${seat} ${headX} ${headY} 401 382 361 ${seat}" stroke-width="19"/>
 <path d="M${headX} 197 ${lowerX} ${lowerY}" stroke-width="21"/>
 </g>
 <path class="chain" d="M214 343 396 352Q428 353 432 378Q435 402 405 405L207 375" stroke="#acbbb5" opacity=".79" stroke-width="4" stroke-dasharray="3 3"/>
 <g class="fork-part"><path d="M${lowerX} ${lowerY} ${x} 358" stroke="url(#${gradient})" stroke-linecap="round" stroke-width="14"/><path d="M${lowerX-9} ${lowerY+8} ${x-6} 355" stroke="${color}" stroke-linecap="round" stroke-width="7"/><circle cx="${x}" cy="358" r="27" fill="#12262a" stroke="#acc7c1" stroke-width="2.2" stroke-dasharray="2 3"/><circle cx="${x}" cy="358" r="6" fill="#bacac3"/></g>
 <path d="M${headX+2} ${headY+3} ${headX-14} 139 ${headX+7} 121 ${headX+43} 125q13 1 15 10" stroke="#88999c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M${headX+24} 124h27m-29 5h23" stroke="#25393c" stroke-width="9" stroke-linecap="round"/>
 <path d="M${headX+38} 132q-25 30 15 62q16 16 14 52" stroke="#b0c6c2" stroke-width="1.5" opacity=".75"/>
 <path d="M360 ${seat} 348 ${seat-43}" stroke="#a8bac2" stroke-linecap="round" stroke-width="10"/>
 <path d="M311 ${seat-53}q28-3 52 5l25-4-15 17h-31z" stroke="#78978f" stroke-width="2" fill="#172427"/>
 <g class="battery-part"><path d="M${headX-12} 221 L${headX+3} 236 424 365Q407 379 401 365 L${headX-29} 227Q${headX-23} 215 ${headX-12} 221Z" fill="url(#${battery})" stroke="#294a48" stroke-width="2.5"/><text class="battery-label" x="${headX-8}" y="249" transform="rotate(-55 ${headX-8} 249)" fill="#224442" text-anchor="end" font-size="12" font-weight="700">${isB?'480 Wh':'360 Wh'}</text><path d="M438 337h13" stroke="#1a4948" stroke-width="2"/></g>
 <g class="hub-part"><circle cx="206" cy="358" r="21" fill="#233c41" stroke="#e0b977" stroke-width="1.8"/><circle cx="206" cy="358" r="15" stroke="#b5c8bf" stroke-dasharray="2 3"/><circle cx="206" cy="358" r="6" fill="#abc4b8"/></g>
 <circle cx="401" cy="382" r="29" fill="#172829" stroke="#8ca6a1" stroke-width="2"/><circle cx="401" cy="382" r="19" stroke="#627b7c" stroke-width="4" stroke-dasharray="20 10"/><path d="M401 382 424 401h23" stroke="#b0bfbe" stroke-width="6" stroke-linecap="round"/>
 <path d="M${x-52} 239h15v20h-18z" fill="#9de4e8" stroke="#d5f7ef"/><path d="M319 ${seat-13}h20" stroke="#ec7b64" stroke-width="6"/>
 ${lock}
 <g class="geometry" font-family="monospace" fill="#b8e4d1" font-size="13">
 <path d="M206 404v54m${x-206} -54v54M206 450h${x-206}M${350} ${seat+4}h-30v164h50" fill="none" stroke="#92ddbb" stroke-width="1" stroke-dasharray="4 5"/>
 <text x="${(206+x)/2}" y="445" text-anchor="middle">${m.base.toLocaleString('vi-VN')} mm</text><text x="312" y="${seat+78}" text-anchor="end">${m.seat} mm</text></g>
 </g></svg>`;
}
const rig=$('#engineering-art'), drawing=$('#config-art'), eng=$('#xuong'), follow=$('#follow'), tabs=$$('[data-part]');
const PC=window.ProductCamera, model=window.ProductModel, opts=model&&{floor:model.floor,background:model.background,halo:model.halo};
const rig3D=PC&&PC.stage($('#engineering-camera'),opts), conf3D=PC&&PC.stage($('#config-camera'),opts);
const rigOld=rig.querySelector('.camera-fallback'), confOld=drawing.querySelector('.camera-fallback');
const angle=$('#bike-angle');let rigPending=false;
function configCamera(){
 const a=+angle.value;$('#bike-angle-out').value=(a>0?'+':'')+a+'°';angle.setAttribute('aria-valuetext',(a>0?'+':'')+a+' độ');
 if(conf3D){const ok=conf3D.render({at:[-.016,.55,0],az:a*Math.PI/180,el:.235,dist:2.86,fov:.64},model.mats(state.color));if(ok)confOld.setAttribute('aria-hidden','true');}
}
angle.oninput=configCamera;
function draw(){
 const rack=Boolean($('input[value="rack"]').checked),lock=Boolean($('input[value="lock"]').checked),picked={...state,rack,lock};
 rigOld.innerHTML=product(state,'rig');confOld.innerHTML=product(picked,'cfg');
 if(rig3D)rigPending=true;if(conf3D)conf3D.set(model.mesh(picked));
 const m=scale[state.size];$('#live-frame').textContent='Cỡ '+state.size+' · '+colors[state.color][0];$('#seat').textContent=m.seat+' mm';$('#base').textContent=m.base.toLocaleString('vi-VN')+' mm';$('#capacity').textContent=state.battery+' Wh';$('#total').textContent=fmt(total());last=-1;render();configCamera();
}
function total(){return 24900000+(state.battery==='480'?2400000:0)+($('input[value="rack"]').checked?720000:0)+($('input[value="lock"]').checked?450000:0);}
const read=['Khung liền','Pin tách từ ống chéo','Moay-ơ sau và đĩa phanh'];
function positionRig(t){
 const i=Math.min(2,Math.floor(t*3));
 let drawn=false;
 if(rig3D){if(rigPending){rigPending=false;rig3D.set(model.mesh(state));}drawn=rig3D.render(model.shot(t),model.mats(state.color),model.shifts(t));}
 if(drawn){rigOld.setAttribute('aria-hidden','true');}
 else{
  const a=clamp((t-.27)*5.3)*(1-clamp((t-.69)*4.6)),z=clamp((t-.63)*3.5);
  const b=rigOld.querySelector('.battery-part'),h=rigOld.querySelector('.hub-part'),f=rigOld.querySelector('.fork-part');
  if(b&&h&&f){b.setAttribute('transform','translate('+Math.round(a*38)+' '+Math.round(a*-61)+')');h.setAttribute('transform','translate('+Math.round(z*-38)+' '+Math.round(z*38)+')');f.setAttribute('transform','translate('+Math.round(z*16)+' '+Math.round(z*-7)+')');}
 }
 if(i!==active){active=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));}
 $('#station').textContent='0'+(i+1)+' / 03';$('#tech-readout').textContent=read[i]+' · Cỡ '+state.size;
 $('#scene-progress').value=Math.round(t*100);
}
let tick=false,last=-1;function render(){
 tick=false;
 const d=eng.getBoundingClientRect(),denom=Math.max(310,eng.offsetHeight-$('.rig').offsetHeight-$('.enghead').offsetHeight);
 const n=rm.matches?0:clamp(-d.top/denom), t=forced===null?n:forced;
 const rect=rig.getBoundingClientRect();
 if((t!==last||rigPending)&&rect.bottom>=-180&&rect.top<=innerHeight+180){positionRig(t);last=t;}
}
function req(){if(!tick){tick=true;requestAnimationFrame(render);}}
addEventListener('scroll',req,{passive:true});
addEventListener('resize',()=>{last=-1;req();configCamera();});
rm.addEventListener?.('change',()=>{follow.hidden=true;forced=null;last=-1;req();});
if('ResizeObserver'in window){new ResizeObserver(()=>{last=-1;req();}).observe(rig);new ResizeObserver(configCamera).observe(drawing);}
tabs.forEach((b,i)=>b.onclick=()=>{forced=[0,.50,.99][i];follow.hidden=rm.matches;last=-1;render();});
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
 $('#route-tip').textContent=['Khởi hành: thử tư thế ngồi, quay tay lái và dừng xe trong khu vực không có giao thông.','Đến dải ven sông: tìm quãng đường riêng cho xe đạp. Thử đổi mức trợ lực nếu bạn đang lái thử xe thật.','Về ngõ: giảm tốc ở góc khuất. Thử xuống xe và dắt bộ để cảm nhận trọng lượng.'][i];}
km.oninput=onRide;onRide();
const dlg=$('#summary'), summary=()=>['Lối R1 · Cỡ '+state.size,colors[state.color][0],state.battery+' Wh',...( $('input[value="rack"]').checked?['Giá chở đồ']:[] ),...( $('input[value="lock"]').checked?['Khóa chữ U']:[] ),fmt(total())].join(' · ');
$('#review').onclick=()=>{$('#summary-body').textContent=summary();$('#message').textContent='';dlg.showModal();};$('#close').onclick=()=>dlg.close();$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary());$('#message').textContent='Đã chép.';}catch{$('#message').textContent='Bạn có thể chọn và chép dòng cấu hình bên trên.';}};
draw();
