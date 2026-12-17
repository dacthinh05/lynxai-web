'use strict';
(() => {
  const $=sel=>document.querySelector(sel);
  const film=$('#film'), actor=$('#actor'), scrollImage=$('#seq'), pause=$('#pause'), result=$('#result');
  const opts=[...document.querySelectorAll('[data-choice]')], cards=[...document.querySelectorAll('[data-item]')], chapters=[...document.querySelectorAll('.chapter')], ticks=[...document.querySelectorAll('.ticks i')];
  const id=document.body.className, cat=id==='ram', cook=id==='chao', bake=id==='bobong';
  const copy=JSON.parse($('#data').textContent), red=matchMedia('(prefers-reduced-motion: reduce)');
  const baseVideo='../../assets/'+id+'.mp4?v=cinema-2';
  const vids=cook?[baseVideo,baseVideo,baseVideo]:[baseVideo,'look-1.mp4','look-2.mp4'];
  const posters=['../../assets/'+id+'.webp?v=cinema-2','look-1.webp','look-2.webp'];
  const Focus={
    ram:[[.506,.323,2.2],[.457,.472,2.75],[.506,.555,2.55]],
    chao:[[.635,.692,2.50],[.573,.849,2.36],[.709,.658,2.25]],
    bobong:[[.491,.759,2.24],[.810,.752,2.48],[.883,.782,2.50]]
  }[id];
  const notes=['Bơ sữa','Ca cao','Dâu'], prices=[18000,22000,20000];
  let paused=red.matches, visible=true, sceneVisible=true, index=0, size=1, mildly=false, box=[], pending=0;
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
  film.addEventListener('playing',()=>{if(film.getAttribute('src')===vids[index])film.classList.add('visible');});
  film.addEventListener('error',()=>{film.classList.remove('visible');mode(true);});
  function draw(){
    pending=0;
    if(!sceneVisible)return;
    const rects=chapters.map(c=>c.getBoundingClientRect()), center=window.innerHeight*(innerWidth<721?.76:.54), base=rects[0].top+rects[0].height/2;
    const raw=clamp((center-base)/(rects[1].top+rects[1].height/2-base),0,2);
    const step=Math.round(raw), x=paused||red.matches?step:raw, a=Math.floor(x), b=Math.min(a+1,2);
    const mix=(j)=>Focus[a][j]+(Focus[b][j]-Focus[a][j])*(x-a), zoom=mix(2);
    const tx=clamp((.5-mix(0))*zoom,-(zoom-1)/2+.008,(zoom-1)/2-.008);
    const ty=clamp((.5-mix(1))*zoom,-(zoom-1)/2+.008,(zoom-1)/2-.008);
    scrollImage.style.setProperty('--dx',100*tx+'%');
    scrollImage.style.setProperty('--dy',100*ty+'%');
    scrollImage.style.setProperty('--scale',zoom);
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
      actor.src=posters[i];
    }
    scrollImage.src='detail-'+(cook?0:i)+'.webp';
    update(); schedule(); playback();
  }
  function mode(value){
    paused=value;
    pause.textContent=value?'Phát tiếp':'Tạm dừng';
    pause.setAttribute('aria-label',value?'Phát chuyển động':'Tạm dừng chuyển động');
    if(value&&red.matches)film.classList.remove('visible');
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
  red.addEventListener('change',()=>mode(red.matches));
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
  update(); mode(paused);
  select(0);
})();
