'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const run=$('.camera-run'), pin=$('.camera-pin'), canvas=$('#camera-canvas'), poster=$('#camera-poster');
  const pause=$('#camera-toggle'), hint=$('#camera-hint'), index=$('#view-index'), description=$('#view-detail'), meter=$('#camera-meter');
  const buttons=[...document.querySelectorAll('[data-shot]')], consent=$('[data-cinematic-audio="lua-bac"]');
  const red=matchMedia('(prefers-reduced-motion: reduce)'), compact=matchMedia('(max-width: 680px)');
  const total=72, anchors=[0,.50,64/72];
  const staticView=new URLSearchParams(location.search).get('motion')==='off';
  const captions=[
    'Nhìn toàn vòng ở góc ba phần tư. Đường sóng chạy liền, không có mối nối nhìn thấy.',
    'Tiến sát mặt bạc. Nhìn vệt sáng chạy dọc theo rãnh nông ở chính giữa.',
    'Xoay qua cạnh để thấy lòng nhẫn bo tròn và mép ôm sát ngón.'
  ];
  let context=canvas.getContext('2d',{alpha:false});
  if(!context) return;
  let live=false,paused=false,visible=true,key='l',w=864,h=486;
  let desired=0, rendered=-1, queued=0,lastZone=-1,lastScroll=-1, stateGeneration=0;
  const sheets=new Map();
  const src=(group) => 'camera/'+key+'-'+String(group).padStart(2,'0')+'.webp';
  const clip=(val,min,max)=>Math.max(min,Math.min(max,val));
  const zone=p=>p<.31?0:p<.72?1:2;
  function cue(name,source,p){
    window.dispatchEvent(new CustomEvent('lynx-cinematic-cue',{detail:{demo:'lua-bac',cue:name,source,progress:p}}));
  }
  function setup(){
    key=(compact.matches||navigator.connection?.saveData)?'s':'l';
    w=key==='s'?512:864;h=key==='s'?288:486;
    canvas.setAttribute('width',w);canvas.setAttribute('height',h);
    for(const [g,e] of sheets){sheets.delete(g);}
    rendered=-1;stateGeneration++;
    canvas.classList.remove('ready');
  }
  function next(){
    if(!queued) queued=requestAnimationFrame(update);
  }
  function load(group,urgent){
    if(group<0||group>12)return;
    if(sheets.has(group))return;
    const entry={result:null};
    sheets.set(group,entry);
    const generation=stateGeneration;
    const img=new Image();
    img.decoding='async';
    img.fetchPriority=urgent?'high':'low';
    img.onload=()=>{
      if(stateGeneration!==generation||sheets.get(group)!==entry)return;
      entry.result=img;
      // Only keep decoded groups around the current stop. The existing image
      // remains on the canvas while a fling fetches its next atlas.
      const around=Math.floor(desired/6);
      for(const [g,e] of sheets){
        if(Math.abs(g-around)>2){sheets.delete(g);}
      }
      if(live&&Math.floor(desired/6)===group) next();
    };
    img.onerror=()=>{ if(sheets.get(group)===entry)entry.result=false; };
    img.src=src(group);
  }
  function paint(frame){
    const group=Math.floor(frame/6), pos=frame%6;
    if(frame===rendered)return;
    if(!sheets.has(group))load(group,true);
    const tile=sheets.get(group)?.result;
    if(tile){
      context.drawImage(tile,(pos%3)*w,Math.floor(pos/3)*h,w,h,0,0,w,h);
      canvas.classList.add('ready');canvas.dataset.frame=String(frame);rendered=frame;
    }
    if(live){load(group+1,false);load(group-1,false);}
  }
  function label(step){
    if(step===lastZone)return;
    index.textContent='0'+(step+1);description.textContent=captions[step];
    for(let i=0;i<buttons.length;i++)buttons[i].setAttribute('aria-pressed',String(i===step));
    lastZone=step;
  }
  function cameraDepth(){
    return Math.max(1,run.offsetHeight-pin.offsetHeight);
  }
  function topOffset(){
    const val=parseFloat(getComputedStyle(pin).top);
    return Number.isFinite(val)?val:$('.head').offsetHeight;
  }
  function scrubProgress(){
    return clip((topOffset()-run.getBoundingClientRect().top)/cameraDepth(),0,1);
  }
  function update(){
    queued=0;
    if(!live||paused||!visible||document.hidden)return;
    const p=scrubProgress(), step=zone(p);
    desired=Math.round(p*total);
    paint(desired);
    run.dataset.progress=p.toFixed(3);
    run.dataset.desired=String(desired);
    meter.style.transform='scaleX('+p+')';
    label(step);
    if(lastScroll!==-1&&step!==lastScroll&&step>0)cue(step===1?'ring-glint':'ring-fabric','scroll',p);
    lastScroll=step;
  }
  function fallback(step){
    desired=Math.round(anchors[step]*total);
    poster.src='camera/still-0'+step+'.webp';
    canvas.classList.remove('ready');
    canvas.dataset.frame=String(desired);
    rendered=-1;
    label(step);meter.style.transform='scaleX('+anchors[step]+')';
  }
  function mode(){
    const should=!red.matches&&!staticView;
    if(should!==live){
      live=should;paused=false;
      lastScroll=-1;
      run.dataset.scroll=live?'on':'off';
      if(live){setup();next();}
      else fallback(lastZone<0?0:lastZone);
    }
    pause.hidden=!live;
    pause.textContent=paused?'Tiếp tục chuyển động':'Tạm dừng chuyển động';
    hint.textContent=live?'Cuộn tới để xoay góc nhìn. Cuộn ngược để xem lại.':'Chọn một góc để xem ảnh tĩnh.';
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    if(live){
      paused=false;mode();
      let top=window.scrollY+run.getBoundingClientRect().top-topOffset()+anchors[i]*cameraDepth();
      window.scrollTo({top,behavior:'smooth'});
    } else fallback(i);
    if(i>0)cue(i===1?'ring-glint':'ring-fabric','control',anchors[i]);
  }));
  pause.addEventListener('click',()=>{paused=!paused;mode();if(!paused)next();});
  addEventListener('scroll',next,{passive:true});addEventListener('resize',next,{passive:true});
  red.addEventListener('change',mode);
  compact.addEventListener('change',()=>{if(live){setup();next();}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)next();});
  if('IntersectionObserver' in window) new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)next();},{rootMargin:'200px 0px'}).observe(run);
  if(consent&&('AudioContext'in window||'webkitAudioContext'in window)){
    consent.hidden=false;
    $('#camera-volume').hidden=false;
  }
  label(0);mode();
  if(!live)fallback(0);
})();
