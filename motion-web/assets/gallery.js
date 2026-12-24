(() => {
  'use strict';
  const cards=[...document.querySelectorAll('.mw-card')];
  const filters=document.querySelector('.g-filters');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const phone=matchMedia('(max-width: 650px), (pointer: coarse)');
  const data=navigator.connection;
  const details=new Map();
  let active=new Set(),tick=0,blockedByModal=false;
  function allowAuto(){
    return !reduce.matches&&!document.hidden&&!data?.saveData&&!['slow-2g','2g'].includes(data?.effectiveType);
  }
  function tell(card,playing){
    const {button}=details.get(card);
    card.classList.toggle('is-playing',playing);
    button.setAttribute('aria-pressed',String(playing));
    button.querySelector('span').textContent=playing?'Dừng video':'Xem video';
  }
  function stop(card){
    const s=details.get(card);
    if(!s||!active.has(card))return;
    s.token++;active.delete(card);s.video.pause();tell(card,false);
  }
  function start(card,auto){
    if(active.has(card)||card.hidden)return;
    const s=details.get(card), {video}=s;
    const mp4=video.dataset.src, webm=video.dataset.webm;
    const preferred=webm&&video.canPlayType('video/webm; codecs="vp9"')?webm:mp4;
    const sources=[...new Set([video.getAttribute('src'),preferred,preferred===mp4?webm:mp4].filter(Boolean))];
    const token=++s.token;active.add(card);s.hint.textContent='';
    function attempt(index){
      if(!active.has(card)||s.token!==token)return;
      const src=sources[index];
      if(!src){
        stop(card);
        if(auto)s.blocked=true;
        else s.hint.textContent='Trình duyệt chưa phát được clip. Bạn vẫn có thể mở demo.';
        return;
      }
      if(video.getAttribute('src')!==src)video.src=src;
      video.muted=true;video.playsInline=true;
      const p=video.play();
      if(!p){tell(card,true);return}
      p.then(()=>{
        if(s.token!==token)return;
        if(active.has(card))tell(card,true);
      }).catch(()=>{
        if(s.token!==token||!active.has(card))return;
        attempt(index+1);
      });
    }
    attempt(0);
  }
  function choose(){
    tick=0;
    if(document.hidden||blockedByModal){for(const x of [...active])stop(x);return}
    const cap=phone.matches?1:2;
    const auto=allowAuto();
    const candidates=cards.filter(card=>{
      const s=details.get(card);
      if(card.hidden||s.paused)return false;
      if(s.manual)return s.ratio>.04||!s.measured;
      return auto&&!s.blocked&&(s.ratio>=.48||active.has(card)&&s.ratio>.07);
    }).sort((a,b)=>{
      const aa=details.get(a),bb=details.get(b);
      return Number(bb.manual)-Number(aa.manual)||Number(active.has(b))-Number(active.has(a))||Number(bb.hover)-Number(aa.hover)||bb.ratio-aa.ratio||aa.index-bb.index;
    });
    const winners=new Set(candidates.slice(0,cap));
    for(const x of [...active])if(!winners.has(x))stop(x);
    for(const c of winners)start(c,!details.get(c).manual);
  }
  function sync(){if(!tick)tick=requestAnimationFrame(choose)}
  for(const [index,card] of cards.entries()){
    const video=card.querySelector('video');
    const button=card.querySelector('.mw-play');
    details.set(card,{video,button,hint:card.querySelector('.mw-video-status'),paused:false,blocked:false,manual:false,hover:false,ratio:0,measured:false,token:0,index});
    button.hidden=false;
    button.addEventListener('click',()=>{
      const s=details.get(card);
      if(active.has(card)){
        s.paused=true;s.manual=false;stop(card);sync();return;
      }
      for(const [other,state] of details)if(other!==card)state.manual=false;
      s.paused=false;s.blocked=false;s.manual=true;
      // Receive transient gesture in this callback even if the browser
      // rejects muted automatic playback. The normal resource budget holds.
      choose();
    });
    const media=card.querySelector('.mw-media');
    media.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){details.get(card).hover=true;sync()}});
    media.addEventListener('pointerleave',()=>{details.get(card).hover=false;sync()});
  }
  if('IntersectionObserver' in window){
    const seen=new IntersectionObserver(entries=>{
      for(const e of entries){
        const card=e.target.closest('.mw-card'),s=details.get(card);
        s.measured=true;s.ratio=e.isIntersecting?e.intersectionRatio:0;
        if(s.ratio<=.04)s.manual=false;
      }
      sync();
    },{threshold:[0,.05,.23,.48,.65,.85,1]});
    cards.forEach(c=>seen.observe(c.querySelector('.mw-media')));
  }
  if(filters){
    filters.hidden=false;
    filters.addEventListener('click',e=>{
      const button=e.target.closest('button[data-show]');if(!button)return;
      let count=0;
      for(const card of cards){
        card.hidden=button.dataset.show!=='all'&&card.dataset.category!==button.dataset.show;
        if(card.hidden){details.get(card).manual=false;stop(card)}
        else count++;
      }
      filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      filters.querySelector('.g-match').textContent=count+' mẫu';
      sync();
    });
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const x of [...active])stop(x)}else sync()});
  for(const collection of [reduce,phone,data])collection?.addEventListener?.('change',()=>{if(reduce.matches){for(const x of [...active]){details.get(x).manual=false;stop(x);}}sync()});
  document.addEventListener('mw-modal',e=>{
    blockedByModal=e.detail===true;
    if(blockedByModal){for(const c of cards){const s=details.get(c);if(active.has(c))stop(c);s.manual=false;}if(tick){cancelAnimationFrame(tick);tick=0}}
    else sync();
  });
})();
