/* Original Foley for the Gian and Lụa Bạc demos. No media requests or audio
   context before the user activates the scene's own sound button. */
(() => {
  'use strict';
  const script = document.currentScript;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!script?.src) return;
  const base = new URL('cinematic-sfx/', script.src);
  const zones = new Set(['gian-entry', 'gian-interior', 'gian-pool']);
  const ring = new Set(['ring-fabric', 'ring-glint', 'ring-select', 'ring-add']);
  const demos = {
    gian:{ zone:'gian-entry', volume:55, files:[...zones,'gian-doorway'] },
    'lua-bac':{ zone:null, volume:55, files:[...ring] }
  };
  const buttonSelector = 'button[data-cinematic-audio]';
  const rangeSelector = 'input[type=range][data-cinematic-volume]';
  const cache = new Map(), cooldown = new Map();
  let chosen = null, waiting = false, current = null, control = null;
  let ctx = null, master = null, bed = null, shot = null;
  let serial = 0, fxSerial = 0, playingZone = null, loadingZone = null;
  let updateQueued = false, stopOrbitFlag = false, lastScroll = -1e6, lastShot = -1e6;
  let cueScope = null, lastError = null;
  const hostDoc = (() => {
    try { return parent !== window && parent.__lynxSoundHost ? parent.document : null; }
    catch (_) { return null; }
  })();
  const observe = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(() => queueRefresh(), {threshold:[0,.08,.18,.42]}) : null;
  const changes = new MutationObserver(records => {
    if (chosen && records.some(r => r.type === 'attributes' ||
        Array.from([...r.addedNodes,...r.removedNodes]).some(n => n.nodeType === 1))) queueRefresh();
  });
  changes.observe(document.body, {subtree:true,childList:true,attributes:true,attributeFilter:['hidden','inert','aria-hidden']});
  const now = () => performance.now();
  function scene(name, type) {
    const key = type === 'control' ? 'data-cinematic-control-scope' : 'data-cinematic-scope';
    return document.querySelector('['+key+'="'+name+'"]');
  }
  function visible(el) {
    if (!el || !el.isConnected || document.hidden || el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    if (r.width < 20 || r.height < 20 || getComputedStyle(el).visibility !== 'visible') return false;
    const y = Math.min(r.bottom,vh) - Math.max(r.top,0);
    const x = Math.min(r.right,vw) - Math.max(r.left,0);
    return y >= Math.min(80,.30*r.height,.18*vh) && x >= Math.min(100,.25*r.width);
  }
  function ui() {
    document.querySelectorAll(buttonSelector).forEach(b => {
      const name=b.dataset.cinematicAudio;
      if (!demos[name]) return;
      const active=chosen===name;
      const busy=active&&waiting;
      const text=busy?'Đang bật hiệu ứng…':active?'Tắt hiệu ứng âm thanh':'Bật hiệu ứng âm thanh';
      if (b.textContent.trim() !== text) b.textContent=text;
      b.setAttribute('aria-pressed',String(active&&!busy));
      b.setAttribute('aria-busy',String(busy));
      if (!AudioEngine) {b.disabled=true;b.title='Trình duyệt không hỗ trợ hiệu ứng âm thanh.';}
      else b.title=lastError===name?'Không phát được hiệu ứng. Bấm để thử lại.':'Hiệu ứng âm thanh phát riêng, không phát cùng nhạc nền.';
    });
    document.querySelectorAll(rangeSelector).forEach(r=>{
      const name=r.dataset.cinematicVolume;
      if (demos[name] && Number(r.value)!==demos[name].volume) r.value=String(demos[name].volume);
    });
  }
  function makeContext() {
    if (!ctx || ctx.state === 'closed') {
      ctx = new AudioEngine({latencyHint:'playback'});
      master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    }
    return ctx;
  }
  function load(name) {
    if (!cache.has(name)) {
      const task=fetch(new URL(name+'.mp3',base),{credentials:'same-origin'})
        .then(r=>{if(!r.ok)throw Error('SFX '+r.status);return r.arrayBuffer();})
        .then(b=>ctx.decodeAudioData(b))
        .catch(e=>{cache.delete(name);throw e;});
      cache.set(name,task);
    }
    return cache.get(name);
  }
  function ramp(s,to,seconds) {
    if (!ctx) return;
    const at=ctx.currentTime;
    if (typeof s.cancelAndHoldAtTime==='function')s.cancelAndHoldAtTime(at);
    else {const prev=s.value;s.cancelScheduledValues(at);s.setValueAtTime(prev,at);}
    s.linearRampToValueAtTime(to,at+Math.max(.008,seconds));
  }
  function fade(slot,seconds) {
    if (!ctx || !slot || slot.stopping) return;
    slot.stopping=true;ramp(slot.gain.gain,0,seconds);
    try {slot.src.stop(ctx.currentTime+seconds+.021);}catch(_){}
  }
  function play(buf,isLoop,seconds,g) {
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=buf;src.loop=isLoop;gain.gain.value=0;src.connect(gain);gain.connect(master);
    const item={src,gain,stopping:false};
    src.onended=()=>{src.disconnect();gain.disconnect();if(shot===item)shot=null;};
    src.start();ramp(gain.gain,g,seconds);
    return item;
  }
  function silence(seconds=.15) {
    if(master)ramp(master.gain,0,seconds);
    fade(bed,seconds);fade(shot,seconds);
    bed=null;shot=null;playingZone=null;loadingZone=null;fxSerial++;cueScope=null;
  }
  function watch() {
    const a=chosen?scene(chosen):null,b=chosen?scene(chosen,'control'):null;
    if(a===current&&b===control)return;
    if(observe)observe.disconnect();
    current=a;control=b;
    if(a&&observe)observe.observe(a);
    if(b&&a!==b&&observe)observe.observe(b);
  }
  function canHear(type) {
    return !!chosen && !waiting && !!ctx && ctx.state === 'running' &&
      demos[chosen].volume > 0 && (visible(current) || (type==='control' && visible(control)));
  }
  function volume(fadeTime=.12) {
    if(!master)return;
    const linear=chosen ? demos[chosen].volume/100 : 0;
    ramp(master.gain,canHear('control')?Math.pow(linear,1.12):0,fadeTime);
  }
  function setZone() {
    if(chosen!=='gian' || !canHear('scroll')) {
      fade(bed,.21);bed=null;playingZone=null;loadingZone=null;return;
    }
    const next=demos.gian.zone;
    if(next===playingZone || next===loadingZone)return;
    const id=serial;loadingZone=next;
    load(next).then(buf=>{
      if(loadingZone!==next || id!==serial || !canHear('scroll') ||
        chosen!=='gian' || demos.gian.zone!==next)return;
      const old=bed;
      bed=play(buf,true,old ? .95 : .42,1);
      playingZone=next;loadingZone=null;fade(old,.86);
    },()=>{if(id===serial&&loadingZone===next) loadingZone=null;});
  }
  function refresh() {
    updateQueued=false;
    if (!chosen) return;
    if(document.hidden) {silence(.115);return;}
    const previous=current;
    watch();
    if(previous && !previous.isConnected && !current && !control) {off();return;}
    volume();setZone();
    if((cueScope==='scroll' && !canHear('scroll')) ||
       (cueScope==='control' && !canHear('control'))) {
      fade(shot,.105);shot=null;cueScope=null;fxSerial++;
    }
  }
  function queueRefresh() {
    if(!chosen || updateQueued)return;updateQueued=true;requestAnimationFrame(refresh);
  }
  function orbitButton(doc) {
    return doc?.querySelector('.lynx-sound-button[aria-pressed="true"],.lynx-sound-button[aria-busy="true"]');
  }
  function stopOrbit() {
    stopOrbitFlag=true;
    try{
      for(const doc of [document,hostDoc]){
        if(doc)orbitButton(doc)?.click();
      }
    }finally{stopOrbitFlag=false;}
  }
  function orbitClick(e) {
    if (chosen && !stopOrbitFlag && e.target?.closest?.('.lynx-sound-button')) off();
  }
  document.addEventListener('click',orbitClick,true);
  if(hostDoc)hostDoc.addEventListener('click',orbitClick,true);
  function off() {
    serial++;chosen=null;waiting=false;silence();watch();ui();
  }
  function on(name) {
    if(!AudioEngine)return;
    if(chosen===name){off();return;}
    if(chosen)off();
    lastError=null;stopOrbit();
    chosen=name;waiting=true;const id=++serial;
    lastScroll=lastShot=-1e6;cooldown.clear();
    ui();watch();
    let resumed;
    try { resumed = makeContext().resume(); }
    catch (_) {lastError=name;off();return;}
    Promise.resolve(resumed).then(()=>{
      if (serial!==id || chosen!==name) return;
      const data=demos[name];
      const probe=data.zone || 'ring-glint';
      return load(probe).then(()=>{
        if (serial!==id || chosen!==name) return;
        waiting=false;ui();refresh();
        for(const file of data.files) if(file!==probe)load(file).catch(()=>{});
      });
    }).catch(()=>{if (serial===id) {lastError=name;off();}});
  }
  document.addEventListener('click',e=>{
    if(!e.isTrusted||!(e.target instanceof Element))return;
    const b=e.target.closest(buttonSelector);
    const name=b?.dataset.cinematicAudio;
    if(!name||!demos[name])return;
    on(name);
  });
  document.addEventListener('input',e=>{
    const field=e.target;
    if(!e.isTrusted||!(field instanceof Element)||!field.matches(rangeSelector))return;
    const name=field.dataset.cinematicVolume;
    if(!demos[name])return;
    const val=Number(field.value);
    if(!Number.isFinite(val))return;
    demos[name].volume=Math.max(0,Math.min(100,val));ui();queueRefresh();
  });
  function effect(name,type) {
    if(!canHear(type))return;
    const t=now(), scroll=type==='scroll';
    const min=scroll?3900:name==='ring-add'?420:280;
    if (t-lastShot<(scroll?550:120) || t-(cooldown.get(name)??-1e6)<min ||
        (scroll&&t-lastScroll<1550))return;
    lastShot=t;if(scroll)lastScroll=t;
    cooldown.set(name,t);
    const id=serial, ticket=++fxSerial;
    cueScope=type;
    load(name).then(buf=>{
      if(serial!==id || fxSerial!==ticket || !canHear(type))return;
      fade(shot,.052);shot=play(buf,false,.021,name==='gian-doorway'?.72:.88);
    },()=>{});
  }
  addEventListener('lynx-cinematic-cue',e=>{
    const detail=e.detail;
    if (!detail || !demos[detail.demo] || typeof detail.cue!=='string')return;
    const {demo,cue,source}=detail;
    const type=source==='control'?'control':'scroll';
    if(demo==='gian' && zones.has(cue)) {
      const old=demos.gian.zone;
      if(old===cue)return;
      demos.gian.zone=cue;
      if(chosen!==demo || !canHear('scroll'))return;
      setZone();
      if(old==='gian-entry' && cue==='gian-interior')effect('gian-doorway',type);
    } else if(demo==='lua-bac' && chosen===demo && ring.has(cue)) effect(cue,type);
  });
  addEventListener('scroll',queueRefresh,{passive:true,capture:true});
  addEventListener('resize',queueRefresh,{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?silence(.1):queueRefresh());
  addEventListener('pagehide',()=>{
    off();
    if(hostDoc)hostDoc.removeEventListener('click',orbitClick,true);
  });
  addEventListener('pageshow',()=>{if(hostDoc)hostDoc.addEventListener('click',orbitClick,true);});
  ui();
})();

