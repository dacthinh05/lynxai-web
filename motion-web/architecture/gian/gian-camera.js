'use strict';
function openGianCamera(d, view){
 if(d.id!=='gian')return ()=>{};
 const W=640,H=360,N=64,PACK=8,cols=4;
 const base='architecture/gian/';
 const q=(t,p=section)=>p.querySelector(t), qa=(t,p=section)=>[...p.querySelectorAll(t)];
 const cues=['gian-entry','gian-interior','gian-pool'];
 const looks=[
  ['Qua hiên đá','Vườn thấp ôm lấy lối đi. Bước vào qua cánh cửa gỗ mở bên trái.','Sân trước',0,'gian0'],
  ['Phòng khách & bếp','Đi ngang sofa và bàn ăn. Từ trong nhà đã nhìn thấy sân sau.','Khách & bếp',.51,'gian1'],
  ['Bên mặt nước','Qua cửa trượt, hiên mở thẳng ra hồ. Đá sáng và gỗ sẫm nối hai không gian.','Hồ bơi',.99,'gian2']
 ];
 const section=document.createElement('section');section.className='gian-camera';
 section.id='gian-camera';
 section.setAttribute('aria-label','Tham quan biệt thự Gian');
 section.innerHTML='<div class="gian-prologue"><div><p class="gian-kicker">GIAN ARCHITECTURE / NHÀ VƯỜN</p><h1>Một mái nhà,<br> <em>ba khoảng thở.</em></h1></div><div><p>Từ lối vào dưới tán cây, qua phòng khách rồi ra sát mặt nước. Cuộn để đi tiếp, hoặc chọn một góc ngay bên dưới.</p><button type="button" data-gian-plan>Mở mặt bằng</button></div></div><div class="gian-track"><div class="gian-sticky"><figure class="gian-frame" data-cinematic-scope="gian"><div class="gian-viewport"><img class="gian-still" width="864" height="486" alt="Mô hình biệt thự Gian nhìn từ vườn trước" src="'+base+'still-0.webp" onerror="this.onerror=null;this.src=\'assets/gian0.webp\'"><canvas width="640" height="360" aria-hidden="true"></canvas><b class="gian-camera-label" aria-hidden="true"><i></i> HÀNH TRÌNH / 01</b><span class="gian-coordinates" aria-hidden="true">GÓC NHÌN · 1,55 M</span></div><figcaption><div><p class="gian-chapter">01 / SÂN TRƯỚC</p><strong>'+looks[0][0]+'</strong><p class="gian-description">'+looks[0][1]+'</p></div><div class="gian-controls"><div class="gian-jumps" aria-label="Chọn góc tham quan">'+looks.map((x,i)=>'<button type="button" data-gian-shot="'+i+'" aria-pressed="'+(!i)+'">'+x[2]+'</button>').join('')+'</div><button type="button" data-cinematic-audio="gian" aria-pressed="false">Bật hiệu ứng âm thanh</button></div></figcaption><div class="gian-meter" aria-hidden="true"><b></b></div></figure></div></div>';
 // Images less central to the journey remain in the original gallery/study and its floor plan.
 const presentation=view.querySelector('.presentation');presentation.before(section);
 const duplicate=presentation.querySelector('.gian h1');if(duplicate){const h2=document.createElement('h2');h2.innerHTML=duplicate.innerHTML;h2.className=duplicate.className;duplicate.replaceWith(h2);}
 presentation.classList.add('gian-photo-stage');
 const canvas=q('canvas'), ctx=canvas.getContext('2d',{alpha:false}), img=q('.gian-still'),track=q('.gian-track'),figure=q('figure'),dots=qa('[data-gian-shot]');
 const fixed=matchMedia('(prefers-reduced-motion: reduce)');
 let packs=new Map, failed=new Set, current=0, seen=-1, emitted=-1, painted=-1, raf=0, actual=0, ready=false, dead=false, lastState=null;
 function picture(index){
  if(packs.has(index)||index<0||index>=Math.ceil(N/PACK))return;
  const im=new Image;packs.set(index,im);im.decoding='async';im.fetchPriority=index<2?'high':'low';
  im.onload=()=>{if(dead)return;const first=!ready;ready=true;schedule();if(first&&!fixed.matches&&!navigator.connection?.saveData){const more=()=>{if(!dead&&!fixed.matches)for(let k=2;k<Math.ceil(N/PACK);k++)picture(k)};window.requestIdleCallback?window.requestIdleCallback(more,{timeout:450}):setTimeout(more,160);}};
  im.onerror=()=>{if(dead)return;failed.add(index);if(index===0&&!ready){section.classList.add('gian-static');painted=-1;schedule();}};
  im.src=base+'frames-'+index+'.webp';
 }
 function frames(n){
  painted=-1;
  const pack=Math.floor(n/PACK), slot=n%PACK;
  if(fixed.matches||!ctx||!ready||!allowMotion())return false;
  [pack,pack+1,pack-1].forEach(picture);
  const s=packs.get(pack);
  if(!s||!s.complete||!s.naturalWidth||failed.has(pack))return false;
  if(Number(canvas.dataset.frame)!==n||!canvas.classList.contains('gian-drawn')){
   ctx.drawImage(s,slot%cols*W,Math.floor(slot/cols)*H,W,H,0,0,W,H);
   canvas.dataset.frame=String(n);canvas.classList.add('gian-drawn');
  }
  painted=n;return true;
 }
 function info(index,p,source, force=false){
  const changed=seen!==index;
  if(changed||force){
   const data=looks[index],tag='0'+(index+1);
   q('.gian-chapter').textContent=tag+' / '+data[2].toUpperCase();
   q('figcaption strong').textContent=data[0];q('.gian-description').textContent=data[1];q('.gian-camera-label').lastChild.textContent=' HÀNH TRÌNH / '+tag;
   dots.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===index)));
   seen=index;
  }
  const r=figure.getBoundingClientRect();
  if((force||emitted!==index)&&r.bottom>0&&r.top<innerHeight&&!document.hidden){window.dispatchEvent(new CustomEvent('lynx-cinematic-cue',{detail:{demo:'gian',cue:cues[index],progress:p,source}}));emitted=index;}
 }
 function still(index){
  const id='still-'+index;
  if(img.dataset.still!==id){
   img.dataset.still=id;img.alt=looks[index][0]+' · mô hình minh họa của Gian';
   img.onerror=()=>{img.onerror=null;img.src='assets/'+looks[index][4]+'.webp'};
   img.src=base+id+'.webp';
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
   current=actual<.39?0:actual<.76?1:2;
   const target=Math.round(actual*(N-1));
   if(!frames(target)&&!canvas.classList.contains('gian-drawn'))still(current);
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
  if(!fixed.matches&&ctx){picture(0);picture(1)}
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
   window.scrollTo({top:window.scrollY+r.top-pinned+actual*Math.max(100,r.height-s.offsetHeight),behavior:'instant'});frames(Math.round(actual*(N-1)));
  }else {painted=-1;still(current);}
  info(current,actual,'control',true);
  schedule();
 }
 function visibility(){if(!document.hidden&&seen>=0)info(current,actual,'scroll',true);schedule();}
 const state=new MutationObserver(schedule);state.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 fixed.addEventListener('change',change);section.addEventListener('click',click);document.addEventListener('visibilitychange',visibility);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);change();
 return ()=>{dead=true;state.disconnect();fixed.removeEventListener('change',change);section.removeEventListener('click',click);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(raf)cancelAnimationFrame(raf);packs.clear()};
}
