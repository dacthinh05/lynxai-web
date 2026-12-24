'use strict';
/* Ba đoạn phim quay thật tự phát, cuộn để đổi cảnh. Hết mỗi đoạn, khung hình nứt đôi như bẻ thanh sô-cô-la, hai nửa tách ra để lộ ảnh sau. */
(()=>{
 const q=s=>document.querySelector(s),unit=q('[data-sequence]'),pin=q('.pin'),c=q('canvas'),g=c.getContext('2d',{alpha:false}),still=q('.shot img');
 if(!g)return;
 const desc=JSON.parse(q('#motion-data').textContent),title=q('#step-title'),copy=q('#step-copy'),num=q('#step-num'),meter=q('.shot-progress i'),pause=q('.camera-pause');
 const choices=[...document.querySelectorAll('[data-shot]')],reduced=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:760px)');
 const fixed=new URLSearchParams(location.search).get('motion')==='off',STOP=[.02,.5,1],WIPE=[[.24,.42],[.6,.78]];
 /* tâm giữ lại của từng cảnh, tính theo tỉ lệ khung */
 const FOCUS=[[.55,.6],[.5,.5],[.35,.42]];
 /* đường gãy: độ lệch ngang so với giữa khung, từ trên xuống */
 const GAY=[.012,-.006,.02,.004,.026,.01,-.012,.006,-.02,-.004,-.024,-.008,.01];
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
 let enabled=false,paused=false,visible=false,raf=0,previous=-1,pics=[],W=1280,H=720,size='';
 /* Khách bật tiết kiệm dữ liệu thì chỉ xem ảnh, không tải phim. */
 const it=navigator.connection?.saveData,PHIM=it?[]:[0,1,2],src=i=>'media/buoc-'+i+(small.matches||it?'-m':'-d')+'.webp';
 function load(){
  const key=src(0);if(size===key)return;size=key;
  pics.forEach(x=>x.bo?.());
  pics=[0,1,2].map(i=>{if(PHIM.includes(i)){const f=new PhimCuon.Tua('media/','buoc-'+i,schedule,undefined,1);if(!i)f.nap();return f;}const im=new Image();im.decoding='async';im.onload=()=>{if(im===pics[i])schedule();};im.src=src(i);return im;});
 }
 const nghi=()=>pics.forEach(x=>x.phat?.(false));
 function schedule(){if(!raf)raf=requestAnimationFrame(tick);}
 function fit(){
  const r=c.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*k),h=Math.round(r.height*k);
  if(w&&h&&(c.width!==w||c.height!==h)){c.width=w;c.height=h;}
  W=c.width;H=c.height;
 }
 /* Phim trả về khung đang phát, ảnh thì là chính nó. */
 const hinh=i=>pics[i].gan?pics[i].gan(0):pics[i];
 function draw(i){
  const im=hinh(i),iw=im.videoWidth||im.naturalWidth,ih=im.videoHeight||im.naturalHeight,s=Math.max(W/iw,H/ih),w=iw*s,h=ih*s;
  g.drawImage(im,(W-w)*FOCUS[i][0],(H-h)*FOCUS[i][1],w,h);
 }
 const ok=i=>{const x=pics[i];return x?.gan?x.du||x.dau?.naturalWidth>0:x?.complete&&x.naturalWidth>0;};
 function frame(p){
  const i=p<WIPE[0][0]?0:p<WIPE[1][0]?1:2,k=i?clamp((p-WIPE[i-1][0])/(WIPE[i-1][1]-WIPE[i-1][0])):1;
  if(!ok(i)||(k<1&&!ok(i-1)))return false;
  fit();
  draw(i);
  if(k<1){
   g.fillStyle='rgba(20,9,5,'+(.55*(1-k)).toFixed(3)+')';g.fillRect(0,0,W,H);
   const e=ease(k),o=e*W*.6;
   for(const m of [-1,1]){
    g.save();g.translate(W/2+m*o,H*(1+.06*e));g.rotate(m*e*.07);g.translate(-W/2,-H);
    g.beginPath();g.moveTo(m<0?-W*.1:W*1.1,-H*.2);
    GAY.forEach((d,n)=>g.lineTo(W*(.5+d),n?n===GAY.length-1?H*1.2:H*n/(GAY.length-1):-H*.2));
    g.lineTo(m<0?-W*.1:W*1.1,H*1.2);g.closePath();
    g.shadowColor='rgba(10,4,2,.7)';g.shadowBlur=26*e;g.fillStyle='#1c0f0a';g.fill();g.shadowColor='transparent';
    g.clip();draw(i-1);g.restore();
   }
  }
  c.classList.add('ready');c.dataset.frame=p.toFixed(3);return true;
 }
 function text(i){
  choices.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  title.textContent=desc.titles[i];copy.textContent=desc.copy[i];num.textContent='0'+(i+1)+' / 03';return i;
 }
 function staticShot(i){still.previousElementSibling.srcset='media/buoc-'+i+'-m.webp';still.src='media/buoc-'+i+'-d.webp';still.alt=desc.alt[i];c.classList.remove('ready');text(i);meter.style.transform='scaleX('+(i+1)/3+')';}
 const rise=()=>parseFloat(getComputedStyle(pin).top)||q(desc.header).offsetHeight,depth=()=>Math.max(1,unit.offsetHeight-pin.offsetHeight);
 function tick(){
  raf=0;if(!visible||!enabled||paused||document.hidden)return;
  const p=clamp((rise()-unit.getBoundingClientRect().top)/depth()),i=p<.33?0:p<.69?1:2;
  /* Đoạn đang xem tải ngay, đoạn kế chỉ tải khi khách đã cuộn vào phần phim. */
  for(let n=0;n<=Math.min(2,p>0?i+1:i);n++)pics[n]?.nap?.();
  /* Phim nào đang nhìn thấy thì phát, còn lại dừng. */
  const b=unit.getBoundingClientRect(),thay=b.bottom>0&&b.top<innerHeight;
  pics.forEach((x,n)=>x.phat?.(thay&&p<(WIPE[n]?.[1]??2)&&(n<1||p>=WIPE[n-1][0])));
  unit.dataset.progress=p.toFixed(3);frame(p);meter.style.transform='scaleX('+p+')';
  if(i!==previous)previous=text(i);
 }
 function mode(){
  const b=!fixed&&!reduced.matches;
  if(b!==enabled){enabled=b;paused=false;unit.dataset.scroll=enabled?'on':'off';if(enabled)schedule();else{nghi();staticShot(previous<0?0:previous);}}
  pause.hidden=!enabled;pause.textContent=paused?'Phát tiếp':'Tạm dừng';
  q('#scroll-hint').textContent=enabled?desc.hint:'Chọn từng bước để xem ảnh.';
 }
 pause.addEventListener('click',()=>{paused=!paused;if(paused)nghi();mode();schedule();});
 choices.forEach((b,i)=>b.addEventListener('click',()=>{
  if(!enabled){previous=i;staticShot(i);return;}
  paused=false;mode();
  scrollTo({top:scrollY+unit.getBoundingClientRect().top-rise()+STOP[i]*depth(),behavior:'smooth'});
 }));
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){if(enabled)load();schedule();}else nghi();},{rootMargin:'500px 0px'}).observe(unit);
 else{visible=true;load();}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 reduced.addEventListener('change',()=>{mode();if(enabled)load();});small.addEventListener('change',()=>{if(enabled&&visible)load();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)nghi();else schedule();});addEventListener('pageshow',schedule);
 previous=text(0);mode();if(!enabled)staticShot(0);
})();
