'use strict';
function openGianCamera(d, view){
 if(d.id!=='gian')return ()=>{};
  const q=(t,p=section)=>p.querySelector(t), qa=(t,p=section)=>[...p.querySelectorAll(t)];
 const cues=['gian-entry','gian-interior','gian-pool'];
 const looks=[
  ['Nhà trong cây','Nhà ở hai tầng, lùi sau một thân cây lớn. Chạng vạng, đèn trong nhà hắt ra bãi cỏ.','Nhà trong cây',0,'nhavuon0'],
  ['Phòng nhìn hồ','Phòng khách bên hồ. Vách gỗ chạy dọc hai bên, dẫn mắt thẳng ra mặt nước.','Phòng nhìn hồ',.57,'nhavuon1'],
  ['Hồ vườn dừa','Hồ bơi của một khu nghỉ. Đèn dưới nước bật lên khi trời vừa tối, hàng dừa in bóng xuống mặt hồ.','Hồ vườn dừa',.99,'nhavuon2']
 ];
 const section=document.createElement('section');section.className='gian-camera';
 section.id='gian-camera';
 section.setAttribute('aria-label','Ba công trình của Gian');
 section.innerHTML='<div class="gian-prologue"><div><p class="gian-kicker">GIAN ARCHITECTURE / CÔNG TRÌNH CHỌN LỌC</p><h1>Ba công trình,<br> <em>ba khoảng thở.</em></h1></div><div><p>Một nhà ở, một phòng khách bên hồ và một hồ bơi khu nghỉ, ở ba nơi khác nhau. Cuộn để xem lần lượt, hoặc chọn ngay bên dưới.</p><button type="button" data-gian-plan>So ba công trình</button></div></div><div class="gian-track"><div class="gian-sticky"><figure class="gian-frame" data-cinematic-scope="gian"><div class="gian-viewport"><img class="gian-still" width="1400" height="933" alt="Căn nhà hai tầng ốp gỗ sẫm dưới một cây lớn, đèn vàng trong nhà lúc chạng vạng" src="assets/nhavuon0.webp?v=anh-that-1"><canvas width="640" height="360" aria-hidden="true"></canvas><b class="gian-camera-label" aria-hidden="true"><i></i> CÔNG TRÌNH / 01</b><span class="gian-coordinates" aria-hidden="true">ẢNH CHỤP</span></div><figcaption><div><p class="gian-chapter">01 / NHÀ TRONG CÂY</p><strong>'+looks[0][0]+'</strong><p class="gian-description">'+looks[0][1]+'</p></div><div class="gian-controls"><div class="gian-jumps" aria-label="Chọn công trình">'+looks.map((x,i)=>'<button type="button" data-gian-shot="'+i+'" aria-pressed="'+(!i)+'">'+x[2]+'</button>').join('')+'</div><button type="button" data-cinematic-audio="gian" aria-pressed="false">Bật hiệu ứng âm thanh</button></div></figcaption><div class="gian-meter" aria-hidden="true"><b></b></div></figure></div></div>';
 // Images less central to the journey remain in the original gallery/study and its floor plan.
 const presentation=view.querySelector('.presentation');presentation.before(section);
 const duplicate=presentation.querySelector('.gian h1');if(duplicate){const h2=document.createElement('h2');h2.innerHTML=duplicate.innerHTML;h2.className=duplicate.className;duplicate.replaceWith(h2);}
 presentation.classList.add('gian-photo-stage');
 const canvas=q('canvas'), ctx=canvas.getContext('2d',{alpha:false}), img=q('.gian-still'),track=q('.gian-track'),figure=q('figure'),dots=qa('[data-gian-shot]');
 const fixed=matchMedia('(prefers-reduced-motion: reduce)');
 let packs=new Map, failed=new Set, current=0, seen=-1, emitted=-1, painted=-1, raf=0, actual=0, ready=false, dead=false, lastState=null;
 // Ba ảnh chụp: ảnh đang xem lại gần chậm, ảnh sau trượt vào như một cánh cửa kính.
 const small=matchMedia('(max-width:700px)'),SLIDE=[[.3,.46],[.68,.84]],ZOOM=[[1,1.13],[1.12,1],[1,1.1]],FOCUS=[[.5,.55],[.55,.5],[.5,.62]];
 function picture(index){
  if(packs.has(index)||index<0||index>2)return;
  const im=new Image;packs.set(index,im);im.decoding='async';im.fetchPriority=index?'low':'high';
  im.onload=()=>{if(dead)return;ready=true;painted=-1;schedule();};
  im.onerror=()=>{if(dead)return;failed.add(index);if(!index&&!ready){section.classList.add('gian-static');painted=-1;schedule();}};
  im.src='assets/'+looks[index][4]+(small.matches||navigator.connection?.saveData?'-sm':'')+'.webp?v=anh-that-1';
 }
 const usable=i=>{const im=packs.get(i);return im&&im.complete&&im.naturalWidth>0};
 function cover(i,t,x,w){
  const im=packs.get(i),W=canvas.width,H=canvas.height,z=ZOOM[i][0]+(ZOOM[i][1]-ZOOM[i][0])*Math.max(0,Math.min(1,t)),k=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,iw=im.naturalWidth*k,ih=im.naturalHeight*k;
  ctx.save();ctx.beginPath();ctx.rect(x,0,w,H);ctx.clip();ctx.drawImage(im,(W-iw)*FOCUS[i][0]+x*.35,(H-ih)*FOCUS[i][1],iw,ih);ctx.restore();
 }
 function frames(p){
  painted=-1;
  if(fixed.matches||!ctx||!ready||!allowMotion())return false;
  [0,1,2].forEach(picture);
  const i=p<SLIDE[0][0]?0:p<SLIDE[1][0]?1:2,u=i?Math.min(1,(p-SLIDE[i-1][0])/(SLIDE[i-1][1]-SLIDE[i-1][0])):1;
  if(!usable(i)||(u<1&&!usable(i-1)))return false;
  const r=canvas.getBoundingClientRect(),q0=Math.min(devicePixelRatio||1,1.6,1400/Math.max(1,r.width)),w=Math.round(r.width*q0),h=Math.round(r.height*q0);
  if(w&&h&&(canvas.width!==w||canvas.height!==h)){canvas.width=w;canvas.height=h;}
  const W=canvas.width,H=canvas.height,e=u*u*(3-2*u),x=W*(1-e);
  if(u<1)cover(i-1,1,0,W);
  cover(i,(p-(i?SLIDE[i-1][0]:0))/((i<2?SLIDE[i][1]:1)-(i?SLIDE[i-1][0]:0)),u<1?x:0,W);
  if(u<1&&u>0){ctx.fillStyle='#1b1f1c';ctx.fillRect(x-3*q0,0,6*q0,H);}
  canvas.dataset.frame=p.toFixed(3);canvas.classList.add('gian-drawn');painted=p;return true;
 }
 function info(index,p,source, force=false){
  const changed=seen!==index;
  if(changed||force){
   const data=looks[index],tag='0'+(index+1);
   q('.gian-chapter').textContent=tag+' / '+data[2].toUpperCase();
   q('figcaption strong').textContent=data[0];q('.gian-description').textContent=data[1];q('.gian-camera-label').lastChild.textContent=' CÔNG TRÌNH / '+tag;
   dots.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===index)));
   seen=index;
  }
  const r=figure.getBoundingClientRect();
  if((force||emitted!==index)&&r.bottom>0&&r.top<innerHeight&&!document.hidden){window.dispatchEvent(new CustomEvent('lynx-cinematic-cue',{detail:{demo:'gian',cue:cues[index],progress:p,source}}));emitted=index;}
 }
 function still(index){
  const id='still-'+index;
  if(img.dataset.still!==id){
   img.dataset.still=id;img.alt=looks[index][0]+'. '+looks[index][1];
   img.src='assets/'+looks[index][4]+'.webp?v=anh-that-1';
  }
  canvas.classList.remove('gian-drawn');delete canvas.dataset.frame;
 }
 function tick(){
  raf=0;if(dead||!section.isConnected)return;
  const manual=section.classList.contains('gian-static'), motion=allowMotion()&&!manual;
  if(motion){
   const r=track.getBoundingClientRect(), s=q('.gian-sticky');
   const travel=r.height-s.offsetHeight;
   const pinned=parseFloat(getComputedStyle(s).top)||0;
   actual=Math.max(0,Math.min(1,(pinned-r.top)/Math.max(100,travel)));
   current=actual<.38?0:actual<.76?1:2;
   if(!frames(actual)&&!canvas.classList.contains('gian-drawn'))still(current);
  }else if(lastState===true&&painted>=0&&!manual){
   // Freeze the exact frame that was visible rather than jumping to a chapter still.
  }else if(manual||painted<0)still(current);
  section.dataset.cameraMode=fixed.matches?'reduced':manual?'still':motion?'scroll':'paused';
  q('.gian-meter').style.setProperty('--gian-progress',actual);
  info(current,actual,'scroll');
  lastState=motion;
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
 function change(){
  section.classList.toggle('gian-static',fixed.matches||!ctx);
  if(!fixed.matches&&ctx){picture(0);picture(1);picture(2)}
  schedule();
 }
 function click(e){
  const button=e.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-gian-plan')){
   const plan=view.querySelector('.deep-gian');
   if(plan){plan.tabIndex=-1;plan.focus({preventScroll:true});plan.scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});}
   return;
  }
  if(!button.hasAttribute('data-gian-shot'))return;
  current=Number(button.dataset.gianShot);actual=looks[current][3];
  if(allowMotion()&&!section.classList.contains('gian-static')){
   const r=track.getBoundingClientRect(), s=q('.gian-sticky');
   const pinned=parseFloat(getComputedStyle(s).top)||0;
   window.scrollTo({top:window.scrollY+r.top-pinned+actual*Math.max(100,r.height-s.offsetHeight),behavior:'instant'});frames(actual);
  }else {painted=-1;still(current);}
  info(current,actual,'control',true);
  schedule();
 }
 function visibility(){if(!document.hidden&&seen>=0)info(current,actual,'scroll',true);schedule();}
 const state=new MutationObserver(schedule);state.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 fixed.addEventListener('change',change);section.addEventListener('click',click);document.addEventListener('visibilitychange',visibility);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);change();
 return ()=>{dead=true;state.disconnect();fixed.removeEventListener('change',change);section.removeEventListener('click',click);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(raf)cancelAnimationFrame(raf);packs.clear()};
}
