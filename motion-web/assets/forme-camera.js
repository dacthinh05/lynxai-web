/* Forme is independent of the gallery lookbook, outfit lab and fit measurements. */
(function(root){
 'use strict';
 const fromScript=new URL('./',document.currentScript?.src||new URL('assets/',document.baseURI)).href;
 const registry=root.LynxSceneModules||(root.LynxSceneModules=Object.create(null));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const presets=[{n:'Đỏ son',fr:.17,art:'outfit0',tag:'F01 · Áo khoác vai xuôi'}, {n:'Nắng',fr:.49,art:'outfit1',tag:'F02 · Bộ vàng nghệ'}, {n:'Sương',fr:.87,art:'outfit2',tag:'F03 · Đầm xanh cổ sơ mi'}];
 registry.forme=(frame,d,view,allowMotion)=>{
  if(d.id!=='forme'||!frame||!view||!root.LynxPhysicalCamera)return ()=>{};
  const section=document.createElement('section');section.className='forme-photo-set';section.setAttribute('aria-labelledby','forme-camera-title');
  section.innerHTML='<header><div><p class="fc-kicker">FORME STUDIO · SÀI GÒN</p><h2 id="forme-camera-title">Dọc theo giá treo.</h2></div><p class="fc-sub">Đi qua ba bộ phối trong cùng một showroom. Chọn trang phục hoặc kéo thanh để đổi điểm nhìn.</p></header><div class="fc-window"><img class="fc-original" alt="" width="768" height="432" decoding="async" loading="lazy"><canvas class="fc-camera" aria-hidden="true"></canvas><span class="fc-slate" aria-hidden="true"></span></div><div class="fc-controls"><div class="fc-marks" role="group" aria-label="Ba bộ phối trong phòng trưng bày"></div><label class="fc-range">Góc máy <input type="range" min="0" max="1000" step="10" value="0" aria-label="Vị trí máy quay Forme"></label><button class="fc-photo" type="button" aria-pressed="false">Ảnh gốc</button></div>';
  const presentation=frame.closest('.presentation');
  if(presentation)presentation.after(section);else frame.after(section);
  const photo=section.querySelector('img'),canvas=section.querySelector('canvas'),tag=section.querySelector('.fc-slate'),zoom=section.querySelector('.fc-range');
  const slider=section.querySelector('input'),buttons=section.querySelector('.fc-marks'),original=section.querySelector('.fc-photo');
  let mode=false,p=0,a=0,raf=0,manual=false,choice=-1,painted=-1,closed=false,here=false,previousMotion=false;
  const signal=new AbortController();
  const jump=document.createElement('button');jump.type='button';jump.className='fc-jump';jump.textContent='Xem góc máy 3D';
  const title=section.querySelector('h2');title.tabIndex=-1;
  jump.addEventListener('click',()=>{section.scrollIntoView({block:'start',behavior:enabled()?'smooth':'instant'});title.focus({preventScroll:true});},{signal:signal.signal});
  frame.append(jump);
  const enabled=()=>!reduced.matches&&(typeof allowMotion!=='function'||allowMotion())&&!mode;
  const camera=root.LynxPhysicalCamera(canvas,{
   url:new URL('forme-camera/',fromScript),count:29,
   position:q=>.520+.04*Math.sin(2.2*q)
  });
  if(!camera){jump.remove();section.remove();return ()=>{};}
  for(const [i,item] of presets.entries()){
   const b=document.createElement('button');b.type='button';b.dataset.fcLook=String(i);b.textContent=item.n;buttons.append(b);
   b.addEventListener('click',()=>{manual=true;p=item.fr;paint(true);},{signal:signal.signal});
  }
  function paint(force=false){
   if(closed)return;
   const m=enabled();
   if(!force&&m===previousMotion&&Math.abs(p-painted)<.0005)return;
   previousMotion=m;painted=p;
   choice=p<.34?0:p<.70?1:2;const item=presets[choice];
   const art='assets/'+(d.art?.[choice]||item.art)+'.webp';
   if(photo.getAttribute('src')!==art){photo.src=art;photo.alt='Ảnh bộ phối '+item.n;}
   tag.textContent=item.tag;
   for(const b of buttons.children)b.setAttribute('aria-pressed',String(+b.dataset.fcLook===choice));
   slider.value=String(Math.round(p*1000));
   slider.setAttribute('aria-valuetext',Math.round(p*100)+'% · '+item.n);
   zoom.hidden=!m;original.hidden=reduced.matches||!(!mode&&m||mode);
   original.textContent=mode?'Xem góc máy':'Ảnh gốc';original.setAttribute('aria-pressed',String(mode));camera.paint(p,m);
  }
  function scroll(){
   raf=0;if(manual||!here||!enabled()||document.hidden)return;
   const rect=section.getBoundingClientRect(),rail=section.querySelector('.fc-window').getBoundingClientRect();
   p=Math.max(0,Math.min(1,(.79*innerHeight-rail.top)/Math.max(.61*innerHeight,rect.height*.66)));
   paint();
  }
  function onScroll(){if(!raf&&!manual&&here&&enabled())raf=requestAnimationFrame(scroll);}
  original.addEventListener('click',()=>{mode=!mode;paint(true);},{signal:signal.signal});
  slider.addEventListener('input',()=>{p=+slider.value/1000;manual=true;paint();},{signal:signal.signal});
  const media=()=>{paint(true);onScroll();};
  root.addEventListener('scroll',onScroll,{passive:true,signal:signal.signal});
  reduced.addEventListener?.('change',media);
  document.addEventListener('visibilitychange',media,{signal:signal.signal});
  const watch=new MutationObserver(records=>{if(records.some(r=>r.target===frame)){const v=Number(frame.dataset.choice)||0;if(v!==a){a=v;p=presets[v].fr;manual=true;}}paint(true);});
  watch.observe(frame,{attributes:true,attributeFilter:['data-choice']});watch.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  camera.visible(false);
  const io='IntersectionObserver'in root?new IntersectionObserver(([entry])=>{here=entry.isIntersecting;camera.visible(here);if(here){paint(true);onScroll();}},{rootMargin:'100px 0px'}):null;
  if(io)io.observe(section);else{here=true;camera.visible(true);}
  paint(true);
  return ()=>{closed=true;signal.abort();io?.disconnect();watch.disconnect();reduced.removeEventListener?.('change',media);if(raf)cancelAnimationFrame(raf);camera.dispose();jump.remove();section.remove();};
 };
})(window);
