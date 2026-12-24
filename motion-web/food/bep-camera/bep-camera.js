'use strict';
function openBepCamera(model,view){
 if(model.id!=='bep')return()=>{};
 const old=view.querySelector('.presentation');if(!old)return()=>{};
 const base='food/bep-camera/', shots=[{sheet:'bot',n:18},{sheet:'ban',n:18},{sheet:'lay',n:27}], N=63;
 const phases=[
  ['Rắc bột','Khối bột nghỉ đủ giờ, rắc thêm một lớp bột khô trước khi cán.','Rắc bột',9],
  ['Ra bàn','Thịt nguội, nấm và cà chua trên lớp phô mai vừa chảy.','Ra bàn',26],
  ['Miếng đầu tiên','Đế mỏng ở giữa, viền phồng, nhấc lên không rũ.','Miếng đầu',50]
 ];
 const section=document.createElement('section');section.className='bep-camera';section.setAttribute('aria-labelledby','bep-camera-title');
 section.innerHTML='<div class="bep-camera-intro"><div><span class="bep-camera-tag">BẾP VUI / TỪ BỘT ĐẾN BÀN</span><h2 id="bep-camera-title">Pizza lên bàn.</h2></div><p>Cuộn để đi từ khối bột tới miếng đầu tiên. Bạn cũng có thể chọn từng đoạn bên dưới.</p></div><div class="bep-camera-track"><figure class="bep-camera-stick"><div class="bep-camera-media"><img alt="Tay rắc bột khô lên khối bột pizza trên mặt bàn" width="1440" height="810" src="'+base+'buoc-0.webp"><canvas aria-hidden="true"></canvas></div><figcaption class="bep-camera-ui"><div class="bep-camera-copy"><strong></strong><small></small></div><div class="bep-camera-controls"><div class="bep-camera-shots" aria-label="Chọn đoạn phim">'+phases.map((s,i)=>'<button type="button" data-bep-shot="'+i+'" aria-pressed="'+(i===0)+'">'+s[2]+'</button>').join('')+'</div><div class="bep-camera-range"><input type="range" min="0" max="62" value="0" step="1" aria-label="Kéo để xem từng khung"><button type="button" class="bep-camera-follow" hidden>Theo nhịp cuộn</button></div></div></figcaption></figure></div>';
 old.before(section);
 const q=s=>section.querySelector(s),canvas=q('canvas'),poster=q('img'),track=q('.bep-camera-track'),stick=q('.bep-camera-stick'),slider=q('input'),follow=q('.bep-camera-follow'),buttons=[...section.querySelectorAll('[data-bep-shot]')];
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let raf=0,manual=null,active=-1,shown=-1,remember=0,near=false,dead=false;
 const film=window.LynxFootage(canvas,base,shots,()=>{shown=-1;schedule()});
 const alts=[poster.alt,'Pizza thịt nguội, nấm và cà chua trên đĩa sứ','Tay nhấc miếng pizza đầu tiên ra khỏi đĩa'];
 const staticMode=()=>media.matches||document.documentElement.classList.contains('paused');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const phase=n=>n<18?0:n<36?1:2;
 function label(n){
  const i=phase(n);if(active!==i){
   active=i;q('.bep-camera-copy strong').textContent=phases[i][0];q('.bep-camera-copy small').textContent=phases[i][1];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  slider.value=n;slider.setAttribute('aria-valuetext',phases[i][0]);
 }
 function still(n){
  const i=phase(n),src=base+'buoc-'+i+'.webp';
  if(poster.getAttribute('src')!==src){poster.src=src;poster.alt=alts[i];}
  canvas.classList.remove('bep-frame-drawn');shown=-1;
 }
 function draw(n){
  if(shown===n)return;
  if(film.draw(n)){shown=n;canvas.dataset.frame=String(n);canvas.classList.add('bep-frame-drawn')}
  else if(!canvas.classList.contains('bep-frame-drawn'))still(n);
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
 return()=>{dead=true;if(raf)cancelAnimationFrame(raf);watch.disconnect();observer?.disconnect();section.removeEventListener('click',choose);slider.removeEventListener('input',slide);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);document.removeEventListener('visibilitychange',schedule);media.removeEventListener?.('change',schedule);film.stop();section.remove()}
}
