'use strict';
const qs=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], rm=matchMedia('(prefers-reduced-motion: reduce)');
const story=qs('.story'), steps=all('[data-stage]'), picks=all('[data-shot]'), resume=qs('#follow-shot');
const PC=window.ProductCamera, model=window.ProductModel, options=model&&{floor:model.floor,background:model.background,halo:model.halo};
const story3D=PC&&PC.stage(qs('#story-camera'),options), lab3D=PC&&PC.stage(qs('#lab-camera'),{...options,background:'d7bbab'});
if(story3D)story3D.set(model.mesh('M'));
let dirty=false,sectionOn=true,held=null,lastView="";
function camera(){
 dirty=false;if(!sectionOn&&held===null)return;
 const r=story.getBoundingClientRect(), page=Math.max(1,r.height-qs('.sticky').offsetHeight), scroll=Math.min(1,Math.max(0,-r.top/page));
 const p=held!==null?held:rm.matches?0:scroll, i=Math.min(2,Math.floor(p*3));
 story.style.setProperty('--progress',p.toFixed(4));steps.forEach((x,j)=>x.classList.toggle('active',j===i));picks.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 qs('#stage-num').textContent='0'+(i+1);
 if(story3D){const c=qs('#story-camera'),key=[Math.round(p*260),c.clientWidth,c.clientHeight].join('|');if(key!==lastView&&story3D.render(model.story(p),model.mats('man','trong')))lastView=key;}
}
function request(){if(!dirty){dirty=true;requestAnimationFrame(camera);}}
picks.forEach((b,i)=>b.onclick=()=>{held=i/2;resume.hidden=rm.matches;request();});
resume.onclick=()=>{held=null;resume.hidden=true;request();};
rm.addEventListener?.('change',()=>{resume.hidden=true;held=null;request();});
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
if('IntersectionObserver'in window)new IntersectionObserver(es=>{sectionOn=es[0].isIntersecting;request();}).observe(story);request();

const defs={frame:{man:['Mận','#772637'],reu:['Rêu','#65714d'],than:['Than','#292a32']},lens:{trong:['Tròng trong','#e9e3d466',0],ghi:['Ghi khói','#4c5569bc',250000],mat:['Mật ong','#ca7c25a6',250000]},size:{S:[131,'Mắt 49 · cầu 18 · càng 140 mm'],M:[138,'Mắt 52 · cầu 19 · càng 145 mm']}};
const state={frame:'man',lens:'trong',size:'M'}, fmt=n=>n.toLocaleString('vi-VN')+' ₫';
const amount=()=>1850000+defs.lens[state.lens][2];
function redraw(){for(const k of Object.keys(state))all('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]===state[k])));
 document.body.style.setProperty('--frame',defs.frame[state.frame][1]);document.body.style.setProperty('--lens',defs.lens[state.lens][1]);qs('#spec').textContent=defs.size[state.size][1];qs('#total').textContent=fmt(amount());orbit();}
for(const k of Object.keys(state))all('[data-'+k+']').forEach(b=>b.onclick=()=>{state[k]=b.dataset[k];redraw();});
const slider=qs('#orbit'), svg=qs('.glasses');
let geoSize='';
function orbit(){
 const a=+slider.value;qs('#angle-label').textContent=(a>0?'+':'')+a+'°';slider.setAttribute('aria-valuetext',(a>0?'+':'')+a+' độ');
 if(!lab3D)return;
 if(geoSize!==state.size){lab3D.set(model.mesh(state.size));geoSize=state.size;}
 const ok=lab3D.render(model.lab(a),model.mats(state.frame,state.lens));
 if(ok)svg.setAttribute('aria-hidden','true');
}
slider.oninput=orbit;
if('ResizeObserver'in window)new ResizeObserver(orbit).observe(qs('#lens-stage'));else addEventListener('resize',orbit);

let drag=null;const lens=qs('#lens-stage');lens.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,value:+slider.value,id:e.pointerId};};
lens.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;if(Math.abs(e.clientX-drag.x)>6)lens.setPointerCapture(drag.id);slider.value=Math.max(-34,Math.min(34,drag.value+(e.clientX-drag.x)/4));orbit();};
lens.onpointerup=lens.onpointercancel=()=>drag=null;
const fit=qs('#width'), suggestion=()=>+fit.value<135?'S':'M';
function measure(){const s=suggestion();qs('#width-n').textContent=fit.value+' mm';qs('#fit-answer').textContent='Cỡ '+s+' ('+defs.size[s][0]+' mm) gần số đo này hơn.';}
fit.oninput=measure;measure();qs('#apply-fit').onclick=()=>{state.size=suggestion();redraw();qs('#tuy-chon').scrollIntoView({behavior:rm.matches?'instant':'smooth'});qs('[data-size="'+state.size+'"]').focus({preventScroll:true});};
const dialog=qs('#receipt'), summary=()=>['Mạch 02 · '+defs.frame[state.frame][0],defs.lens[state.lens][0],'Cỡ '+state.size+' ('+defs.size[state.size][0]+' mm)',fmt(amount())].join(' · ');
qs('#save').onclick=()=>{qs('#receipt-text').textContent=summary();qs('#notice').textContent='';dialog.showModal();};
qs('#close').onclick=()=>dialog.close();qs('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary());qs('#notice').textContent='Đã chép.';}catch{qs('#notice').textContent='Bạn có thể chọn và chép dòng cấu hình bên trên.';}};
redraw();
