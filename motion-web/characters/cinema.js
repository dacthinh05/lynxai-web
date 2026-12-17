'use strict';
(() => {
  const $=sel=>document.querySelector(sel);
  const film=$('#film'), actor=$('#actor'), scrollImage=$('#seq'), pause=$('#pause'), result=$('#result');
  const opts=[...document.querySelectorAll('[data-choice]')], cards=[...document.querySelectorAll('[data-item]')], chapters=[...document.querySelectorAll('.chapter')], ticks=[...document.querySelectorAll('.ticks i')];
  const id=document.body.className, cat=id==='ram', cook=id==='chao', bake=id==='bobong';
  const copy=JSON.parse($('#data').textContent), red=matchMedia('(prefers-reduced-motion: reduce)');
  const baseVideo='../../assets/'+id+'.mp4?v=camera-3';
  const vids=cook?[baseVideo,baseVideo,baseVideo]:[baseVideo,'look-1.mp4','look-2.mp4'];
  const isStatic=()=>red.matches||new URLSearchParams(location.search).get('motion')==='off';
  const angles=[...document.querySelectorAll('[data-angle]')], sceneCanvas=$('#cam-scroll'), ctx=sceneCanvas?.getContext('2d',{alpha:false});
  const pictures=['../../assets/'+id+'.webp?v=camera-3','look-1.webp','look-2.webp'];
  const shots=[.15,4.75], stripFrames=36;
  const atlasCache=new Map();
  let shownAngle=-1, pendingTime=null, wanted={idx:-1,v:0};
  function angleFrame(angle){
    if(angle===shownAngle)return;
    shownAngle=angle;
    $('#angle-counter').textContent=angle?'02 / 02':'01 / 02';
    angles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===angle)));
  }
  function stillAngle(angle){
    actor.src=angle?'angle-'+(cook?0:index)+'.webp':pictures[index];
    film.classList.remove('visible');
    angleFrame(angle);
  }
  function autoAngle(){
    if(paused||!film.classList.contains('visible'))return;
    const at=film.currentTime;
    angleFrame(at>=82/24&&at<168/24?1:0);
  }
  function seek(){
    if(pendingTime===null||film.readyState<1)return;
    film.currentTime=pendingTime;pendingTime=null;autoAngle();
  }
  film.addEventListener('loadedmetadata',seek);
  film.addEventListener('timeupdate',autoAngle);
  if(angles.length){
    angles[0].parentElement.hidden=false;
    angles.forEach((button,n)=>button.onclick=()=>{
      stillAngle(n);
      pendingTime=shots[n];
      if(!paused){seek();playback();}
    });
  }
  const canvasKey=(i,v)=>v+':'+i;
  function tile(i,v,urgent){
    if(i<0||i>=6||!ctx)return;
    const key=canvasKey(i,v);
    if(atlasCache.has(key))return;
    const e={},pic=new Image();
    atlasCache.set(key,e);pic.decoding='async';
    pic.fetchPriority=urgent?'high':'low';
    pic.onload=()=>{
      if(atlasCache.get(key)!==e)return;
      e.pic=pic;
      // Release decoded tiles for previous finish choices or far-away angles.
      for(const [k] of atlasCache){
        const [choice,group]=k.split(':').map(Number);
        if(choice!==wanted.v||Math.abs(group-Math.floor(wanted.idx/6))>2)atlasCache.delete(k);
      }
      if(v===wanted.v&&i===Math.floor(wanted.idx/6))schedule();
    };
    pic.src='orbit-'+v+'-'+i+'.webp';
  }
  function stageFrame(n,v){
    if(!ctx)return;
    const f=Math.min(stripFrames-1,Math.max(0,n)),i=Math.floor(f/6),offset=f%6;
    wanted={idx:f,v};
    tile(i,v,true);
    const source=atlasCache.get(canvasKey(i,v))?.pic;
    if(source){
      ctx.drawImage(source,offset%3*480,Math.floor(offset/3)*270,480,270,0,0,480,270);
      sceneCanvas.classList.add('ready');sceneCanvas.dataset.frame=String(f);
    }
    tile(i+1,v,false);tile(i-1,v,false);
  }
  const notes=['Bơ sữa','Ca cao','Dâu'], prices=[18000,22000,20000];
  let paused=isStatic(), visible=true, sceneVisible=true, index=0, size=1, mildly=false, box=[], pending=0;
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  function playback(){
    if(paused||!visible||document.hidden){film.pause();return;}
    const path=vids[index];
    if(film.getAttribute('src')!==path){
      film.classList.remove('visible');
      film.src=path;
    }
    film.muted=true;
    film.play().catch(e=>{
      if(e.name==='AbortError'||paused||!visible||document.hidden)return;
      mode(true);
    });
  }
  film.addEventListener('playing',()=>{
    if(film.getAttribute('src')===vids[index]){
      film.classList.add('visible');seek();autoAngle();
    }
  });
  film.addEventListener('seeked',()=>{if(!paused){film.classList.add('visible');autoAngle();}});
  film.addEventListener('error',()=>{film.classList.remove('visible');mode(true);});
  function draw(){
    pending=0;
    if(!sceneVisible)return;
    const rects=chapters.map(c=>c.getBoundingClientRect()), center=window.innerHeight*(innerWidth<721?.76:.54), base=rects[0].top+rects[0].height/2;
    const raw=clamp((center-base)/(rects[1].top+rects[1].height/2-base),0,2);
    const step=Math.round(raw), variant=cook?0:index;
    if(isStatic()||(paused&&!sceneCanvas?.classList.contains('ready'))){
      sceneCanvas?.classList.remove('ready');
      const still=step>=1?'angle-'+variant+'.webp':'detail-'+variant+'.webp';
      if(scrollImage.getAttribute('src')!==still)scrollImage.src=still;
    } else if(!paused)stageFrame(Math.round(raw/2*(stripFrames-1)),variant);
    ticks.forEach((v,i)=>v.classList.toggle('on',i===step));
    $('#stage-caption').textContent=chapters[step].querySelector('.mini').textContent;
    if(cook) scrollImage.parentElement.classList.toggle('ready',step===2);
  }
  function schedule(){if(!pending)pending=requestAnimationFrame(draw);}
  function update(){
    if(cat)result.textContent='R01 · '+copy.opts[index]+' · Cỡ '+copy.cards[size][0]+' · 690.000 đ';
    if(cook){
      result.textContent=copy.cards[index][0]+' · '+copy.cards[index][1]+' · '+(mildly?'Bớt cay':'Theo vị của bếp');
      $('.reset').textContent=mildly?'Giữ vị gốc':'Bớt cay';
      $('.reset').setAttribute('aria-pressed',mildly);
    }
    if(bake)result.textContent=box.length?box.map(i=>notes[i]).join(' + ')+' · '+box.reduce((s,i)=>s+prices[i],0).toLocaleString('vi-VN')+' đ'+(box.length===3?' · Đủ hộp':' · Còn '+(3-box.length)+' chỗ'):'Hộp đang trống. Chọn vị đầu tiên nhé.';
    cards.forEach((b,i)=>{
      if(bake){b.disabled=box.length===3;b.lastElementChild.textContent=b.disabled?'Hộp đã đầy':'Thêm một chiếc';}
      else{
        const selected=i===(cat?size:index);
        b.setAttribute('aria-pressed',selected);
        b.lastElementChild.textContent=selected?'Đã chọn':(cat?'Chọn cỡ '+copy.cards[i][0]:'Chọn món này');
      }
    });
  }
  function select(i){
    const changed=index!==i;
    index=i;
    opts.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
    $('#note').textContent=copy.desc[i];
    if(cook){
      $('#dish-image').src='dish-'+i+'.webp';
      $('#dish-image').alt=copy.cards[i][0]+' trên đĩa';
      $('#finished').src='dish-'+i+'.webp';
    } else if(changed){
      film.pause();film.classList.remove('visible');
      actor.src=shownAngle===1?'angle-'+i+'.webp':pictures[i];
      pendingTime=shots[shownAngle===1?1:0];
      sceneCanvas?.classList.remove('ready');
    }
    scrollImage.src='detail-'+(cook?0:i)+'.webp';
    update(); schedule(); playback();
  }
  function mode(value){
    paused=value;
    pause.textContent=value?'Phát tiếp':'Tạm dừng';
    pause.setAttribute('aria-label',value?'Phát chuyển động':'Tạm dừng chuyển động');
    if(value&&isStatic())film.classList.remove('visible');
    schedule();playback();
  }
  opts.forEach((b,i)=>b.onclick=()=>select(i));
  cards.forEach((b,i)=>b.onclick=()=>{
    if(cat){size=i;update();}
    else if(cook)select(i);
    else if(box.length<3){
      box.push(i);select(i);
      if(box.length===3) $('.reset').focus();
    }
  });
  if($('.reset'))$('.reset').onclick=()=>{if(cook)mildly=!mildly;else box=[];update()};
  pause.hidden=false;pause.onclick=()=>mode(!paused);
  red.addEventListener('change',()=>mode(isStatic()));
  document.addEventListener('visibilitychange',playback);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries){if(e.target===actor) visible=e.isIntersecting;else sceneVisible=e.isIntersecting;}
      schedule();playback();
    });
    observer.observe(actor);observer.observe(scrollImage.parentElement);
  }
  angleFrame(0); update(); mode(paused);
  select(0);
})();
