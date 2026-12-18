(() => {
  'use strict';
  const rail=document.querySelector('#tour'), stage=rail?.querySelector('.tour-frame');
  if(!stage) return;
  const canvas=stage.querySelector('#orbit'), ctx=canvas.getContext('2d'), photo=stage.querySelector('#room-photo'), video=stage.querySelector('#room-film');
  const controls=stage.querySelector('#room-controls'), slider=stage.querySelector('#scrub'), play=stage.querySelector('#room-play'), follow=stage.querySelector('#follow');
  const buttons=[...stage.querySelectorAll('[data-step]')], hint=stage.querySelector('.story-help');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), phone=matchMedia('(max-width:760px)');
  const dir='room-poses/';
  const chapters=[
    {frame:0,start:0,alt:'Cận mép vải rêu và đường bo đệm',note:'Đường bo ôm sát mép đệm.'},
    {frame:23,start:17,alt:'Góc chéo thấy các đệm hạ vào đế',note:'Đệm hạ vào từng đế ghế.'},
    {frame:42,start:34,alt:'Ba mô-đun trượt sát nhau trên tấm thảm',note:'Ba đế ghế trượt sát để khép khe.'},
    {frame:59,start:50,alt:'Toàn cảnh hệ ghế rêu và bàn thấp khi đã lắp',note:'Nhìn cả góc dài, bàn thấp và lối đi.'}
  ];
  const clamp=(n)=>Math.max(0,Math.min(59,Number(n)||0));
  let manual=false,index=0,phase=-1,drawn=-1,source=-1,raf=0,vis=false,loaded=false,playing=false;
  const sheets=new Map();
  function poster(n){
    if(source===n)return;
    source=n;photo.src=dir+'key-'+n+'.webp';photo.alt=chapters[n].alt;
  }
  function load(group){
    if(!ctx||sheets.has(group)||group<0||group>5)return;
    const image=new Image();sheets.set(group,image);image.decoding='async';
    image.onload=()=>{if(Math.floor(index/10)===group)paint(index);};
    image.onerror=()=>sheets.set(group,null);
    image.src=dir+'sheet-'+group+'.webp';
  }
  function paint(n){
    if(playing || reduce.matches) return;
    const g=Math.floor(n/10), sheet=sheets.get(g);
    if(!ctx || !sheet?.complete||!sheet.naturalWidth){canvas.hidden=true;photo.hidden=false;return;}
    if(drawn!==n){
      const i=n%10;
      ctx.drawImage(sheet,(i%5)*576,Math.floor(i/5)*324,576,324,0,0,576,324);
      drawn=n;
    }
    photo.hidden=true;canvas.hidden=false;
  }
  function set(n){
    index=Math.round(clamp(n));
    const p=chapters.reduce((m,c,i)=>index>=c.start?i:m,0);
    stage.dataset.roomFrame=String(index);
    slider.value=String(index);
    if(phase!==p){
      phase=p;poster(p);
      stage.querySelector('#phase-number').textContent='0'+(p+1);
      stage.querySelector('#phase-caption').textContent=chapters[p].note;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===p)));
    }
    slider.setAttribute('aria-valuetext',chapters[p].note);
    if(!reduce.matches&&!playing&&(manual||vis||phone.matches)){
      let group=Math.floor(index/10);
      if(!phone.matches||manual)load(group);
      if(!phone.matches&&vis&&index%10>=7)load(group+1);
      if(!phone.matches&&vis&&index%10<=2)load(group-1);
      paint(index);
    }else if(!playing){canvas.hidden=true;photo.hidden=false;}
  }
  function sync(){
    raf=0;
    if(manual||playing||reduce.matches||phone.matches||!vis)return;
    const size=rail.offsetHeight-stage.offsetHeight;
    set(size>1?-rail.getBoundingClientRect().top/size*59:0);
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync);};
  function stop(){
    if(!playing)return;
    playing=false;video.pause();video.hidden=true;
    play.textContent='Phát cảnh lắp';set(index);canvas.hidden=reduce.matches||canvas.hidden;
  }
  function choose(n){stop();manual=true;follow.hidden=phone.matches||reduce.matches;set(n);}
  slider.addEventListener('input',()=>choose(slider.value));
  buttons.forEach((el,i)=>el.addEventListener('click',()=>choose(chapters[i].frame)));
  follow.addEventListener('click',()=>{manual=false;follow.hidden=true;slider.focus();schedule();});
  play.addEventListener('click',async()=>{
    if(playing){stop();return;}
    if(reduce.matches)return;
    manual=true;playing=true;follow.hidden=phone.matches;
    if(!loaded){video.src='room-poses/assembly.mp4';loaded=true;}
    video.hidden=false;canvas.hidden=true;photo.hidden=false;
    try{video.currentTime=0;await video.play();if(!playing)return;photo.hidden=true;play.textContent='Dừng cảnh lắp';}
    catch{stop();choose(59);}
  });
  video.addEventListener('timeupdate',()=>{if(playing&&video.duration>0)set(video.currentTime/video.duration*59);});
  video.addEventListener('ended',()=>{set(59);stop();});
  video.addEventListener('error',()=>{stop();choose(59);});
  function mediaMode(){
    if(reduce.matches)stop();
    manual=false;play.hidden=reduce.matches;follow.hidden=true;
    hint.innerHTML=reduce.matches?'Đang giảm chuyển động.<br>Chọn từng bước để xem ảnh.':phone.matches?'Chọn từng bước để xem gần.<br>Có thể phát cả cảnh lắp.':'Cuộn để tiến hoặc lùi.<br>Cũng có thể chọn từng bước.';
    drawn=-1;set(0);schedule();
  }
  const observer=new IntersectionObserver(([entry])=>{vis=entry.isIntersecting;if(!vis&&playing)stop();set(index);schedule();},{rootMargin:'100px 0px'});
  observer.observe(stage);
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  reduce.addEventListener('change',mediaMode);phone.addEventListener('change',mediaMode);
  controls.hidden=false;mediaMode();
})();
