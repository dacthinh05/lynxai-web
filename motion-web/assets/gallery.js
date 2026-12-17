(() => {
  'use strict';
  const cards=[...document.querySelectorAll('.mw-card')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let active=null;
  function tell(card,playing) {
    card.classList.toggle('is-playing',playing);
    const button=card.querySelector('.mw-play');
    button.setAttribute('aria-pressed',String(playing));
    button.querySelector('span').textContent=playing?'Dừng video':'Xem video';
  }
  function stop(card) {
    if(!card)return;
    card.querySelector('video').pause();
    tell(card,false);
    if(active===card)active=null;
  }
  function start(card,via) {
    if(via!=='click'&&reduce.matches)return;
    const video=card.querySelector('video');
    const hint=card.querySelector('.mw-video-status');
    if(active===card&&active.dataset.playMode==='click')return;
    if(active!==card)stop(active);
    active=card;card.dataset.playMode=via;
    const webm=video.dataset.webm, mp4=video.dataset.src;
    const primary=(webm&&video.canPlayType('video/webm; codecs="vp9"'))?webm:mp4;
    const reserve=primary===mp4?webm:mp4;
    function attempt(src,retry) {
      if(!src||active!==card)return;
      if(video.getAttribute('src')!==src)video.src=src;
      const started=video.play();
      if(started)started.then(()=>{
        if(active===card){tell(card,true);hint.textContent='';}
        else video.pause();
      }).catch(()=>{
        if(active!==card)return;
        if(retry&&reserve&&reserve!==src){attempt(reserve,false);return;}
        stop(card);
        if(via==='click')hint.textContent='Không phát được video trong trình duyệt này. Bạn vẫn có thể mở demo.';
      });
    }
    attempt(video.getAttribute('src')||primary,true);
  }
  for(const card of cards) {
    const b=card.querySelector('.mw-play');
    b.addEventListener('click',()=> {
      if(active===card&&card.dataset.playMode==='click')stop(card);
      else start(card,'click');
    });
    const media=card.querySelector('.mw-media');
    media.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')start(card,'hover')});
    media.addEventListener('pointerleave',()=>{if(active===card&&card.dataset.playMode==='hover')stop(card)});
  }
  if('IntersectionObserver' in window) {
    const seen=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.target===active&&!e.isIntersecting)stop(active);
    },{threshold:0});
    cards.forEach(c=>seen.observe(c));
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(active)});
  reduce.addEventListener?.('change',()=>{if(reduce.matches)stop(active)});
})();
