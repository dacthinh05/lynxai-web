'use strict';
function openBepCamera(model,view){
 if(model.id!=='bep')return()=>{};
 const old=view.querySelector('.presentation');if(!old)return()=>{};
 const base='food/bep-camera/', W=640,H=360,N=55,cols=4,per=12;
 const phases=[
  ['Từ cạnh bàn','Cạnh đĩa, lớp vỏ dày và chén xốt hiện ở những độ sâu khác nhau.','Cạnh bàn',0],
  ['Qua miệng đĩa','Máy quay vòng sang bên. Mép đĩa và chiếc nĩa dịch khác nhau vì đứng ở hai vị trí thật.','Qua đĩa',27],
  ['Từ phía trên','Nhìn rõ lớp phô mai, vỏ cháy nhẹ và những lát xúc xích trên cùng một chiếc pizza.','Từ trên',54]
 ];
 const section=document.createElement('section');section.className='bep-camera';section.setAttribute('aria-labelledby','bep-camera-title');
 section.innerHTML='<div class="bep-camera-intro"><div><span class="bep-camera-tag">BẾP VUI / GÓC QUAY MÓN ĂN</span><h2 id="bep-camera-title">Pizza lên bàn.</h2></div><p>Cuộn để máy quay đi vòng quanh một chiếc pizza xúc xích cay. Bạn cũng có thể chọn góc nhìn bên dưới.</p></div><div class="bep-camera-track"><figure class="bep-camera-stick"><div class="bep-camera-media"><img alt="Pizza xúc xích cay trên đĩa sứ, cạnh chén xốt và khăn bàn" width="640" height="360" src="'+base+'still-0.webp"><canvas width="640" height="360" aria-hidden="true"></canvas></div><figcaption class="bep-camera-ui"><div class="bep-camera-copy"><strong></strong><small></small></div><div class="bep-camera-controls"><div class="bep-camera-shots" aria-label="Chọn góc máy">'+phases.map((s,i)=>'<button type="button" data-bep-shot="'+i+'" aria-pressed="'+(i===0)+'">'+s[2]+'</button>').join('')+'</div><div class="bep-camera-range"><input type="range" min="0" max="54" value="0" step="1" aria-label="Kéo đổi góc máy"><button type="button" class="bep-camera-follow" hidden>Theo nhịp cuộn</button></div></div></figcaption></figure></div>';
 old.before(section);
 const q=s=>section.querySelector(s),canvas=q('canvas'),poster=q('img'),ctx=canvas.getContext('2d',{alpha:false}),track=q('.bep-camera-track'),stick=q('.bep-camera-stick'),slider=q('input'),follow=q('.bep-camera-follow'),buttons=[...section.querySelectorAll('[data-bep-shot]')];
 const media=matchMedia('(prefers-reduced-motion: reduce)'),packs=new Map();
 let raf=0,manual=null,active=-1,shown=-1,remember=0,near=false,dead=false;
 const staticMode=()=>media.matches||!ctx||document.documentElement.classList.contains('paused');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const phase=n=>n<14?0:n<41?1:2;
 function pack(i){
  if(i<0||i>=Math.ceil(N/per))return null;
  if(!packs.has(i)){
   const img=new Image();img.decoding='async';img.onload=schedule;img.onerror=()=>{img.onload=null;schedule()};img.src=base+'frames-'+i+'.webp';packs.set(i,img);
  }return packs.get(i);
 }
 function label(n){
  const i=phase(n);if(active!==i){
   active=i;q('.bep-camera-copy strong').textContent=phases[i][0];q('.bep-camera-copy small').textContent=phases[i][1];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  slider.value=n;slider.setAttribute('aria-valuetext',phases[i][0]);
 }
 function still(n){
  const i=phase(n),src=base+'still-'+i+'.webp';
  if(poster.getAttribute('src')!==src)poster.src=src;
  canvas.classList.remove('bep-frame-drawn');shown=-1;
 }
 function draw(n){
  const i=Math.floor(n/per),slot=n%per,img=pack(i);
  if(!img||!img.complete||!img.naturalWidth){if(shown<0)still(n);return}
  if(shown!==n){ctx.drawImage(img,(slot%cols)*W,Math.floor(slot/cols)*H,W,H,0,0,W,H);shown=n;canvas.dataset.frame=String(n);canvas.classList.add('bep-frame-drawn')}
  for(const other of [i-1,i+1])pack(other);
 }
 function render(){
  raf=0;if(dead)return;
  const fixed=staticMode();section.classList.toggle('bep-still',fixed);
  follow.hidden=fixed||manual===null;slider.disabled=fixed;
  if(fixed){const n=manual??remember;label(n);still(n);return}
  if(!near||document.hidden)return;
  const r=track.getBoundingClientRect(),top=parseFloat(getComputedStyle(stick).top)||0,progress=clamp((top-r.top)/Math.max(80,r.height-stick.offsetHeight),0,1);
  const n=manual??Math.round((N-1)*progress);
  remember=n;label(n);draw(n);
 }
 function schedule(){if(!dead&&!raf)raf=requestAnimationFrame(render)}
 function choose(e){
  const b=e.target.closest('button');if(!b)return;
  if(b===follow){manual=null;schedule();return}
  if(b.dataset.bepShot===undefined)return;
  manual=phases[Number(b.dataset.bepShot)][3];schedule();
 }
 function slide(){manual=Number(slider.value);schedule()}
 const watch=new MutationObserver(schedule);watch.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 const observer='IntersectionObserver'in window?new IntersectionObserver(es=>{near=es[0].isIntersecting;schedule()},{rootMargin:'90px'}):null;
 if(observer)observer.observe(section);else near=true;
 section.addEventListener('click',choose);slider.addEventListener('input',slide);
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);media.addEventListener?.('change',schedule);
 label(0);schedule();
 return()=>{dead=true;if(raf)cancelAnimationFrame(raf);watch.disconnect();observer?.disconnect();section.removeEventListener('click',choose);slider.removeEventListener('input',slide);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);document.removeEventListener('visibilitychange',schedule);media.removeEventListener?.('change',schedule);for(const im of packs.values()){im.onload=null;im.onerror=null}section.remove()}
}
