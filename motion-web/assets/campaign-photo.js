/* Đi qua ba ảnh chụp theo vị trí cuộn: lại gần một điểm trong ảnh, rồi ảnh sau mở ra từ chính điểm đó.
   Mỗi ảnh khai báo data-title, data-focus="x,y" và data-focus-tall cho bản cắt dọc (tỉ lệ 0..1). */
(()=>{
 'use strict';
 const story=document.querySelector('.journey'),stage=story?.querySelector('.stage');
 const plates=[...(stage?.querySelectorAll('.plate')||[])],status=stage?.querySelector('.scene-status p'),line=stage?.querySelector('.scene-progress i');
 if(!plates.length||!status||!line)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),last=plates.length-1;
 const ease=t=>t*t*(3-2*t),clamp=t=>Math.max(0,Math.min(1,t));
 let raf=0,shown=0;
 document.documentElement.classList.add('ready');
 // Vị trí trên màn hình của một điểm trong ảnh đang phủ kín khung (object-fit:cover).
 function point(img){
  const W=stage.clientWidth,H=stage.clientHeight,w=img.naturalWidth||3,h=img.naturalHeight||2;
  const [x,y]=((h>w&&img.dataset.focusTall)||img.dataset.focus).split(',').map(Number);
  const [ox,oy]=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100),s=Math.max(W/w,H/h);
  return [(W-w*s)*ox+w*s*x,(H-h*s)*oy+h*s*y];
 }
 function clear(){plates.forEach(i=>i.removeAttribute('style'));}
 function draw(){
  raf=0;
  if(reduce.matches){clear();status.textContent=plates[0].dataset.title;shown=0;return;}
  const p=clamp(-story.getBoundingClientRect().top/Math.max(1,story.offsetHeight-stage.offsetHeight)),s=p*last;
  const far=Math.hypot(stage.clientWidth,stage.clientHeight)*1.25;
  let from=null;
  plates.forEach((img,i)=>{
   const open=i?ease(clamp((s-i+.72)/.5)):1,leave=i<last?ease(clamp((s-i)/.8)):0;
   const at=point(img),gone=i<last&&s-i>=.8;
   img.style.opacity=open>0&&!gone?1:0;
   img.style.transformOrigin=at[0]+'px '+at[1]+'px';
   img.style.transform='scale('+(1+(i?(1-open)*.12:0)+leave*.7).toFixed(4)+')';
   const mask=i&&open<1&&from?'radial-gradient(circle at '+from[0].toFixed(0)+'px '+from[1].toFixed(0)+'px,#000 '+(far*open*.72).toFixed(0)+'px,transparent '+(far*open).toFixed(0)+'px)':'none';
   img.style.maskImage=mask;img.style.webkitMaskImage=mask;
   from=at;
  });
  line.style.transform='scaleX('+p.toFixed(3)+')';
  const n=Math.min(last,Math.round(s));
  if(n!==shown){shown=n;status.textContent=plates[n].dataset.title;}
 }
 const ask=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(draw);};
 for(const t of['scroll','resize','pageshow'])addEventListener(t,ask,{passive:true});
 document.addEventListener('visibilitychange',ask);reduce.addEventListener?.('change',ask);
 plates.forEach(i=>i.addEventListener('load',ask));
 draw();
})();
