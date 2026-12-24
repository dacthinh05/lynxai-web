/* Opt-in soundtrack. While enabled, eligible local pages load as their own
   documents in this tab's host. This keeps one real player without re-running
   unrelated page scripts in a shared DOM. No service worker or telemetry. */
(() => {
  'use strict';
  const script=document.currentScript;
  if(!script||!document.body||!window.URL||!window.history?.pushState)return;
  const root=new URL('./',script.src);
  const music=new URL('anh/lynx-orbit-skip.mp3',root).href;
  const opt='lynx-music-choice-v1', position='lynx-music-pos-orbit-skip-v1';
  const allowed=new Set(['','kho-repo/','kho-skill/','tai-lieu/','bai-viet/','bo-skill-dung-video/',
    'motion-web/','motion-web/afterlight/','motion-web/stillwild/','motion-web/afterhours/','motion-web/relay/']);
  const local=url=>url.origin===root.origin&&url.pathname.startsWith(root.pathname);
  const path=url=>url.pathname.slice(root.pathname.length).replace(/(^|\/)index\.html$/,'$1');
  const filterKeys=new Set(['tim','chu-de','danh-cho','giay-phep','sap-xep','nhom','loai','xem']);
  function eligible(url){
    if(!local(url))return false;
    const p=path(url);
    if(!allowed.has(p))return false;
    if(!url.search)return true;
    if(p!=='kho-repo/'&&p!=='kho-skill/')return false;
    for(const key of url.searchParams.keys())if(!filterKeys.has(key))return false;
    return true;
  }
  function activation(e) {
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const a=e.target instanceof Element?e.target.closest('a[href]'):null;
    if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
    try {return new URL(a.href)} catch (_) {}
  }
  function watchVideo(callback){
    for(const type of ['play','pause','ended','volumechange'])
      document.addEventListener(type,e=>{
        if(e.target instanceof HTMLVideoElement)callback();
      },true);
  }
  function audible(doc){
    return [...doc.querySelectorAll('video')].some(v=>!v.paused&&!v.ended&&!v.muted&&v.volume>0);
  }
  // A normal frame simply gets the normal page. Only our exact live frame
  // can request a handoff from its same-origin parent, with no global messaging.
  if(window.parent!==window){
    let host;
    try {host=window.parent.__lynxSoundHost;
      if(!host?.accepts(window))return;
    } catch (_) {return}
    document.addEventListener('click',e=>{
      const url=activation(e);
      if(!url||!local(url))return;
      const here=new URL(location.href);
      if(url.pathname===here.pathname&&url.search===here.search)return;
      if(host.follow(window,url.href))e.preventDefault();
    });
    watchVideo(()=>host.adjust(window));
    return;
  }

  const mark=document.querySelector('.thanh .tem,.mw-top .mw-brand');
  if(!mark)return; // Demos open within the session; only Lynx headers show this control.
  const home=!!mark.closest('.lx-reel .lx-stage');
  const file=location.protocol==='file:';
  let enabled=false,wanted=false,visibilityPaused=false,initialised=false,lastSave=0,playAttempt=0;
  let frame=null,waiting=null,originScroll=0,session=0;
  const initialUrl=location.href,initialTitle=document.title;
  const originToken='lynx-audio-origin', frameToken='lynx-audio-frame';
  const volume=.48, duck=.095;
  const audio=document.createElement('audio');
  audio.loop=true;
  audio.preload='none';
  audio.volume=volume;
  audio.setAttribute('aria-hidden','true');
  audio.className='lynx-sound-media';
  const host=document.createElement('div');
  host.className='lynx-sound-host';
  const dock=document.createElement('div');
  dock.className='lynx-sound-dock';
  const status=document.createElement('span');
  status.className='lynx-sound-status';
  status.setAttribute('role','status');
  const dockTitle=document.createElement('span');
  dockTitle.className='lynx-sound-name';
  dockTitle.textContent='Nhạc nền Lynx AI';
  function makeControl(){
    const b=document.createElement('button');
    b.type='button';b.className='lynx-sound-button';
    b.setAttribute('aria-label','Nhạc nền');
    b.setAttribute('aria-pressed','false');
    b.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path class="lynx-sound-on" d="M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/><path class="lynx-sound-off" d="m16 10 4 4m0-4-4 4"/><path class="lynx-sound-pending" d="M16 12h.1m2 0h.1m2 0h.1"/></svg>';
    b.addEventListener('click',toggle);
    return b;
  }
  const dockButton=makeControl();
  let headerButton=null;
  if(home){
    host.classList.add('lynx-sound-home');
    document.documentElement.classList.add('lynx-home-audio');
    const caption=document.createElement('span');
    caption.className='lynx-sound-caption';
    caption.setAttribute('aria-hidden','true');
    caption.textContent='Nhạc nền';
    dockButton.append(caption);
  }else{
    const group=document.createElement('div');
    group.className='lynx-brand-with-audio';
    headerButton=makeControl();
    mark.before(group);group.append(mark,headerButton);
  }
  dock.append(dockButton,dockTitle,status);
  host.append(audio,dock);
  // The floating control is near the start of the keyboard order, not behind the footer.
  if(home)document.body.prepend(host);
  else document.body.append(host);
  const css=document.createElement('style');
  css.textContent=`
    .lynx-brand-with-audio{display:inline-flex;align-items:center;gap:8px;flex:none}
    .ms .lynx-brand-with-audio{margin-right:auto}
    .lynx-sound-button{display:inline-grid;place-items:center;flex:none;width:44px;height:44px;padding:0;cursor:pointer;border:1px solid #a8c9ff8a;border-radius:50%;color:#f0f5ff;background:#132650;box-shadow:none}
    .lynx-sound-button:hover{background:#214375;border-color:#d5e7ff}
    .lynx-sound-button:focus-visible{outline:2px solid #ffd78c;outline-offset:3px}
    .lynx-sound-on,.lynx-sound-pending,.lynx-sound-dock,.lynx-sound-media{display:none}
    .lynx-sound-button[aria-pressed=true] .lynx-sound-on{display:initial}
    .lynx-sound-button[aria-pressed=true] .lynx-sound-off,.lynx-sound-button[aria-busy=true] .lynx-sound-off{display:none}
    .lynx-sound-button[aria-busy=true]{border-style:dashed;color:#ffdf9c}
    .lynx-sound-button[aria-busy=true] .lynx-sound-pending{display:initial}
    .lynx-sound-frame{display:block;position:fixed;inset:0;width:100%;height:calc(100% - 48px - env(safe-area-inset-bottom));margin:0;padding:0;border:0;background:#152344}
    .lynx-sound-frame[aria-hidden=true]{visibility:hidden;pointer-events:none}
    html.lynx-sound-framed{overflow:hidden}
    html.lynx-sound-framed body > :not(.lynx-sound-host){display:none!important}
    .lynx-sound-host.is-framed{position:fixed;inset:0;z-index:2147483000;background:#142346}
    .lynx-sound-host.is-framed .lynx-sound-dock{display:flex;position:absolute;inset:auto 0 0;align-items:center;gap:9px;height:calc(48px + env(safe-area-inset-bottom));padding:0 max(10px,env(safe-area-inset-right)) env(safe-area-inset-bottom) max(10px,env(safe-area-inset-left));box-sizing:border-box;background:#142346;color:#edf5ff;font:600 .8rem/1.2 system-ui;border-top:1px solid #8eaded45}
    .lynx-sound-dock .lynx-sound-button{border-color:transparent}
    .lynx-sound-name{white-space:nowrap}
    .lynx-sound-status{font-size:.75rem;color:#c8ddf1}
    @media(max-width:430px){.lynx-brand-with-audio{gap:4px}}

    /* Homepage only. Keep the existing full-width dock while framed across sections. */
    .lynx-sound-home:not(.is-framed) .lynx-sound-dock{
      position:fixed;z-index:80;display:flex;align-items:center;gap:0;
      right:max(16px,calc(env(safe-area-inset-right) + 10px));
      bottom:max(16px,calc(env(safe-area-inset-bottom) + 10px));
    }
    .lynx-sound-home:not(.is-framed) .lynx-sound-button{
      display:inline-flex;gap:8px;align-items:center;justify-content:center;
      width:auto;min-width:46px;height:46px;padding:0 14px;
      border:1px solid #b2c6f193;border-radius:999px;
      background:#16274bea;color:#f5f8ff;box-shadow:0 5px 20px #09152f48;
      font:650 .82rem/1.1 system-ui,sans-serif;white-space:nowrap;
    }
    .lynx-sound-home:not(.is-framed) .lynx-sound-button:hover{background:#263e71;border-color:#d6e6ff}
    .lynx-sound-home:not(.is-framed) .lynx-sound-button[aria-pressed=true]{color:#ffe4aa;border-color:#edce89;background:#273b67}
    .lynx-sound-home:not(.is-framed) .lynx-sound-button[aria-busy=true]{border-style:dashed}
    .lynx-sound-home:not(.is-framed) .lynx-sound-name,.lynx-sound-home.is-framed .lynx-sound-caption{display:none}
    .lynx-sound-home:not(.is-framed) .lynx-sound-status{
      position:absolute;width:1px;height:1px;overflow:hidden;white-space:nowrap;clip-path:inset(50%);
    }
    html.wl-khoa .lynx-sound-home:not(.is-framed) .lynx-sound-dock{visibility:hidden}
    html.lynx-home-audio{scroll-padding-block-end:76px}
    @media(max-width:500px){
      .lynx-sound-home:not(.is-framed) .lynx-sound-dock{
        right:max(12px,calc(env(safe-area-inset-right) + 8px));
        bottom:max(12px,calc(env(safe-area-inset-bottom) + 8px));
      }
      .lynx-sound-home:not(.is-framed) .lynx-sound-button{width:46px;padding:0}
      .lynx-sound-home:not(.is-framed) .lynx-sound-caption{display:none}
    }
  `;
  document.head.append(css);

  function update(message=''){
    const starting=wanted&&!enabled;
    for(const b of (headerButton?[headerButton,dockButton]:[dockButton])){
      b.setAttribute('aria-pressed',String(enabled));
      b.setAttribute('aria-busy',String(starting));
      b.title=starting?'Đang tải nhạc nền · Bấm để hủy':enabled?'Tắt nhạc nền':'Bật nhạc nền';
      if(starting)b.setAttribute('aria-description','Đang tải nhạc nền. Bấm để hủy.');
      else b.removeAttribute('aria-description');
    }
    status.textContent=message||(starting?'Đang tải nhạc nền…':'');
  }
  function get(store,key){
    try{return window[store].getItem(key)} catch (_) {return null}
  }
  function set(store,key,value){
    try{window[store].setItem(key,String(value))}catch(_){}
  }
  function save(force=false){
    const now=performance.now();
    if(audio.src&&Number.isFinite(audio.currentTime)&&(force||now-lastSave>4000)){
      lastSave=now;set('sessionStorage',position,audio.currentTime.toFixed(2));
    }
  }
  function adjust(){
    let other=!frame&&audible(document);
    try {other=other||!!frame&&audible(frame.contentDocument)}catch(_){}
    audio.volume=other?duck:volume;
  }
  function failed(){
    wanted=enabled=visibilityPaused=false;update('Không phát được nhạc.');
  }
  function toggle(){
    if (enabled||wanted){
      playAttempt++;
      wanted=enabled=visibilityPaused=false;
      save(true);audio.pause();set('localStorage',opt,'off');update();
      return;
    }
    if(!initialised){
      initialised=true;
      const resume=Number(get('sessionStorage',position));
      audio.addEventListener('loadedmetadata',()=>{
        if(Number.isFinite(audio.duration)&&resume>0&&resume<audio.duration)audio.currentTime=resume;
      },{once:true});
      audio.src=music;
    }
    const attempt=++playAttempt;
    wanted=true;adjust();update();
    audio.play().then(()=>{
      if(attempt!==playAttempt||!wanted)return;
      enabled=true;
      if(document.hidden){visibilityPaused=true;audio.pause()}
      set('localStorage',opt,'on');update();
    },()=>{if(attempt===playAttempt&&wanted)failed()});
  }
  audio.addEventListener('timeupdate',()=>save());
  audio.addEventListener('error',()=>{if(enabled||wanted)failed()});
  addEventListener('pagehide',()=>{
    playAttempt++;
    save(true);
    wanted=enabled=visibilityPaused=false;audio.pause();update();
  });
  addEventListener('visibilitychange',()=>{
    if(document.hidden&&enabled&&!audio.paused){visibilityPaused=true;audio.pause();save(true)}
    else if(!document.hidden&&enabled&&visibilityPaused){
      visibilityPaused=false;audio.play().catch(failed);
    }
  });
  dockButton.title='Bật nhạc nền';
  if(headerButton)headerButton.title=dockButton.title;
  if(get('localStorage',opt)==='on'){
    dockButton.title='Bật lại nhạc nền';
    if(headerButton)headerButton.title=dockButton.title;
  }
  watchVideo(adjust);

  function cancelPending(){
    if(!waiting)return;
    clearTimeout(waiting.timer);
    waiting.element.remove();waiting=null;
  }
  function showOrigin(){
    cancelPending();
    if(frame){frame.remove();frame=null}
    host.classList.remove('is-framed');
    document.documentElement.classList.remove('lynx-sound-framed');
    document.title=initialTitle;
    scrollTo({top:originScroll,behavior:'instant'});
    adjust();update();
  }
  function native(url,replace=false){
    save(true);
    replace?location.replace(url.href):location.assign(url.href);
  }
  function openFrame(url,push){
    if(!eligible(url)||file){native(url,!push);return}
    cancelPending();
    const el=document.createElement('iframe');
    el.className='lynx-sound-frame';
    el.title='Nội dung Lynx AI';
    el.allowFullscreen=true;
    el.setAttribute('aria-hidden','true');
    el.tabIndex=-1;
    const current=waiting={element:el,target:url,ready:false,timer:0};
    function fallback(){
      if(waiting!==current)return;
      cancelPending();native(url,!push);
    }
    current.reveal=()=>{
      if(waiting!==current)return;
      // Our shared script announces before load; otherwise do a regular
      // navigation instead of displaying a wrong, failed or blocked document.
      if(!current.ready){fallback();return}
      let doc;
      try {
        doc=el.contentDocument;
        if(!doc||!eligible(new URL(doc.location.href)))throw Error('Not a supported page');
        if(push){
          if(!session){
            session=Date.now();
            const old=history.state&&typeof history.state==='object'?history.state:{};
            history.replaceState({...old,lynxSound:session,lynxView:originToken},'');
            if(!document.querySelector('base')) {
              const b=document.createElement('base');b.href=initialUrl;
              document.head.prepend(b);
            }
          }
          history.pushState({lynxSound:session,lynxView:frameToken,lynxPath:url.href},'',url.href);
        }
      }catch(_){fallback();return}
      if(!frame)originScroll=scrollY;
      else frame.remove();
      clearTimeout(current.timer);waiting=null;frame=el;
      frame.removeAttribute('aria-hidden');
      frame.tabIndex=0;
      frame.title=doc.title||'Nội dung Lynx AI';
      document.title=frame.title;
      host.classList.add('is-framed');
      document.documentElement.classList.add('lynx-sound-framed');
      adjust();update();
      frame.focus({preventScroll:true});
    };
    el.addEventListener('load',current.reveal,{once:true});
    current.timer=setTimeout(fallback,12000);
    el.src=url.href;host.prepend(el);
    update('Đang mở trang…');
  }
  const bridge = {
    accepts(win){
      if(waiting?.element.contentWindow===win){
        const requested=waiting;
        requested.ready=true;
        // All page scripts were deferred before this script. Don't wait on
        // unrelated media to reveal the already parsed document.
        requestAnimationFrame(requested.reveal);
        return true;
      }
      return frame?.contentWindow===win;
    },
    follow(win,href){
      if(frame?.contentWindow!==win)return false;
      const u=new URL(href);
      if(!local(u))return false;
      // Same-document anchors, downloads and new-tab clicks are left native.
      // Unhandled paths leave the host and regain standard page navigation.
      if((enabled||wanted)&&eligible(u)&&!u.hash)openFrame(u,true);
      else native(u,false);
      return true;
    },
    adjust(win){if(frame?.contentWindow===win)adjust()}
  };
  Object.defineProperty(window,'__lynxSoundHost',{value:bridge,configurable:true});
  document.addEventListener('click',e=>{
    if((!enabled&&!wanted)||file||frame)return;
    const url=activation(e),here=new URL(location.href);
    if(!url||!eligible(url)||url.hash||path(url)===path(here))return;
    e.preventDefault();openFrame(url,true);
  });
  addEventListener('popstate',e=>{
    if(!session)return;
    if(e.state?.lynxSound===session&&e.state.lynxView===frameToken){
      const u=new URL(e.state.lynxPath);
      try {
        if(frame&&frame.contentDocument.location.href===u.href){
          // A rapid Forward can return to the frame still on screen. Cancel
          // any older Back request so it cannot overwrite the active address.
          cancelPending();update();return;
        }
      }catch(_){}
      openFrame(u,false);
    } else if(frame||waiting)showOrigin();
  });
})();
