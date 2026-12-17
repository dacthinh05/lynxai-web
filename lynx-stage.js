/* One native scroll position for the camera and Lynx's original wave.
   No wheel interception, inertial chase or repeated MP4 seeks. */
(() => {
  'use strict';
  const reel = document.querySelector('.lx-reel');
  if (!reel || !CSS.supports('height:100svh') || !CSS.supports('position:sticky')) return;
  const get = selector => reel.querySelector(selector);
  const stage = get('.lx-stage'), subject = get('.lx-shot'), image = get('.dau-anh');
  const poster = image.querySelector('picture img');
  const story = get('.lx-story'), nav = get('.thanh'), cue = get('.lx-cue');
  const neon = get('.lx-arc'), sign = get('.lx-sign'), line = get('.lx-timeline i');
  const atmosphere=get('.lx-nebula');
  const cards = [...document.querySelectorAll('.vao-kho .cua')];
  const compact = matchMedia('(max-width:899px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.min(1, Math.max(0, x));
  const fade = (a,b,v) => { const x=clamp((v-a)/(b-a)); return x*x*(3-2*x); };
  const elements = [subject, neon, sign, story, nav, cue, line, atmosphere, ...cards];
  const animations = [];
  let height, distance, start, shift, focusY, phone, active = false;
  let resizeRAF = 0, priorWidth, priorHeight, native = false, previous = -1;
  let film = null, cache = null, paintReady = false, filmIdle = 0;
  let filmIdleNative = false;

  // A short greeting separated by a real resting interval. No animation
  // frames are queued during the pause, away from the stage or in a hidden tab.
  function stopGreeting(f) {
    clearTimeout(f.rest);
    cancelAnimationFrame(f.tick);
    f.rest=f.tick=0;
  }
  function canGreet(f) {
    return film===f && !document.hidden && !still.matches && progress()===0;
  }
  function welcome(f,from=0) {
    stopGreeting(f);
    if (!canGreet(f)) return;
    let started;
    function wave(t) {
      if (!canGreet(f)) return;
      if (started===undefined) started=t+(from===0?90:0);
      const pct=clamp(from+Math.max(0,t-started)/2760);
      f.origin=pct>.56 ? pct-1 : pct;
      drawFrame(pct);
      if (pct<1) f.tick=requestAnimationFrame(wave);
      else { f.tick=0; f.rest=setTimeout(()=>welcome(f),2850); }
    }
    f.tick=requestAnimationFrame(wave);
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      cancelFilmIdle();
      if (film?.ready) stopGreeting(film);
    } else if (film?.ready) welcome(film,(film.origin+1)%1);
    else planFilm();
  });
  // Atlas cells are sampled in order from the site's original greeting clips.
  // Always draw the current pose, not a queue of intermediate poses. An
  // unavailable or still-decoding sheet simply leaves the poster in place.
  function showPose(p) {
    if (!film?.ready) return;
    const f=film;
    stopGreeting(f);
    const t=fade(.015,.945,p);
    if (t===1) f.origin=0;
    const phase=t+f.origin*(1-t);
    drawFrame(phase<0 ? 1+phase : phase);
    if (p===0) welcome(f,(f.origin+1)%1);
  }
  function drawFrame(phase) {
    const f=film;
    const i=Math.round(phase*(f.cols*7-1));
    if (f.current === i) return;
    f.current = i;
    const {width:w, height:h} = f.canvas;
    const sx=(i%f.cols)*w, sy=Math.floor(i/f.cols)*h;
    f.context.drawImage(f.sheet,sx,sy,w,h,0,0,w,h);
    // During the open-palm frames, amplify the existing two or three wrist
    // beats. Remap a small rectangle of atlas pixels only, tapering the
    // displacement to zero at the wrist. No pixel reads or duplicate hands.
    const beats=phone?[15,23,31]:[14,23,30];
    const sway=beats.reduce((v,x)=>v+Math.max(0,1-Math.abs(i-x)/4.3)**1.15,0);
    if (sway>0) waveHand(f,sx,sy,w,sway);
  }
  function waveHand(f,sx,sy,width,sway) {
    // Coordinates in a 180px-wide reference frame of each original clip.
    const k=width/180, wrist=phone?61:73;
    const pivot=Math.ceil(wrist*k), top=Math.round((phone?24:26)*k);
    const from=Math.round((phone?23:14)*k), handRight=Math.round((phone?57:54)*k);
    for (let y=top;y<pivot;y+=2) {
      const v=y/k;
      const delta=Math.round(sway*Math.min(phone?12:13,(wrist-v)*.43)*k*fade(top,top+8*k,y));
      if (delta<1) continue;
      const right=Math.round((phone?64:62)*k-Math.max(0,v-47)*.20*k);
      const mid=Math.min(handRight,right-2);
      const h=Math.min(2,pivot-y), x=from-delta;
      f.context.drawImage(f.sheet,sx,sy+y,from,h,0,y,x,h);
      f.context.drawImage(f.sheet,sx+from,sy+y,mid-from,h,x,y,mid-from,h);
      f.context.drawImage(f.sheet,sx+mid,sy+y,right-mid,h,mid-delta,y,right-mid+delta,h);
    }
  }
  function cancelFilmIdle() {
    if (!filmIdle) return;
    if (filmIdleNative) window.cancelIdleCallback(filmIdle);
    else clearTimeout(filmIdle);
    filmIdle=0;
  }
  function canLoadFilm() {
    if (!active || film || document.hidden || still.matches || navigator.connection?.saveData) return false;
    const box=reel.getBoundingClientRect();
    return box.bottom>0 && box.top<innerHeight && progress()<1;
  }
  function planFilm(urgent=false) {
    if (film || !paintReady || !canLoadFilm()) return;
    if (urgent) {cancelFilmIdle();mountFilm();return}
    if (filmIdle) return;
    function ready() {
      filmIdle=0;
      if (canLoadFilm()) mountFilm();
    }
    if (typeof window.requestIdleCallback==='function') {
      filmIdleNative=true;
      filmIdle=window.requestIdleCallback(ready,{timeout:1250});
    } else {
      filmIdleNative=false;
      filmIdle=setTimeout(ready,450);
    }
  }
  // Keep the greeting from competing with the actual poster and first paint.
  // Idle starts only after the initial load and selected poster's decode.
  function afterPoster() {
    let wait;
    try {wait=poster?.decode?.()} catch (_) {}
    Promise.resolve(wait).catch(()=>{}).then(()=>{
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        paintReady=true;
        planFilm();
      }));
    });
  }
  if (document.readyState==='complete') afterPoster();
  else addEventListener('load',afterPoster,{once:true});
  function mountFilm() {
    // Keep one decoded sheet, even while fonts and viewport dimensions settle.
    if (!cache || cache.phone !== phone) {
      const sheet = new Image();
      sheet.decoding = 'async';
      sheet.fetchPriority = 'low';
      sheet.src = phone ? 'anh/lx-frames-doc.webp' : 'anh/lx-frames-nhip.webp';
      cache = { phone, sheet };
    }
    const sheet = cache.sheet, cols = phone ? 7 : 8;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d',{alpha:false});
    if (!context || !sheet.decode) return;
    canvas.setAttribute('aria-hidden','true');
    const request = film = {sheet,cols,canvas,context,ready:false,current:-1,origin:0,tick:0};
    sheet.decode().then(() => {
      if (film !== request) return;
      canvas.width = sheet.naturalWidth / cols;
      canvas.height = sheet.naturalHeight / 7;
      request.ready = true;
      showPose(progress());
      image.querySelector('.lop-clip').append(canvas);
    }).catch(() => { if (film === request) {film=null;cache=null;} });
  }
  function camera(p) {
    const enter=fade(.045,.54,p), settle=fade(.53,1,p);
    const approach=fade(0,.64,p), depart=fade(.21,.51,p);
    const x=shift*enter;
    const y=phone ? focusY*enter-height*.105*settle : -height*.10*settle;
    const zoom=1+(phone ? .265 : .12)*approach-.36*settle;
    return [
      { transform:'translate3d('+x+'px,'+y+'px,0) scale('+zoom+')' },
      { transform:'rotate('+(-41*p-12*approach)+'deg) scale('+(1+.12*approach)+')',
        opacity:.92-.68*settle },
      { transform:'translate3d(0,'+(-height*.045*settle)+'px,0) scale('+(1.28-.28*approach)+')',
        opacity:fade(.27,.64,p)*(phone ? .92 : .87) },
      { transform:phone?'translate3d(0,'+(height*.18*depart)+'px,0)':'translate3d('+(-15*depart)+'%,0,0)',
        opacity:1-fade(.10,.41,p) },
      { opacity:1-fade(.24,.5,p) },
      { opacity:1-fade(0,.22,p) },
      { transform:'scaleX('+p+')' },
      { transform:'translate3d('+(-14*approach)+'%,'+(4*approach-6*settle)+'%,0) scale('+(1+.10*approach)+')',
        opacity:.72+.28*approach-.18*settle }
    ];
  }
  function cardPose(p,side) {
    const reveal=1-fade(0,1,p);
    return {transform:'translate3d('+(side*reveal*4)+'%,'+(reveal*48)+'px,0) rotate('+(side*reveal*2.5)+'deg)'};
  }
  // Chromium and other supporting browsers can run the camera off the main
  // thread. Absolute pixel ranges keep it aligned if lower sections expand.
  function bindTimeline() {
    if (!window.ScrollTimeline || !('rangeStart' in Animation.prototype) ||
        !CSS.supports('animation-range: 0px 10px')) return false;
    try {
      const timeline=new ScrollTimeline({source:document.scrollingElement,axis:'block'});
      const run=(el,frames,from,to) => {
        const a=el.animate(frames,{timeline,fill:'both',rangeStart:(start+from*distance)+'px',rangeEnd:(start+to*distance)+'px'});
        animations.push(a);
        if (a.timeline!==timeline) throw Error('Unsupported timeline');
      };
      const views=Array.from({length:41},(_,i)=>camera(i/40));
      views[0].forEach((_,i)=>run(elements[i],views.map(v=>v[i]),0,1));
      cards.forEach((card,i)=>run(card,Array.from({length:17},(_,k)=>cardPose(k/16,i?1:-1)),1,1.5));
      return true;
    } catch {
      animations.splice(0).forEach(a=>a.cancel());
      return false;
    }
  }
  function progress() {return Math.max(0,Math.min(1.5,(scrollY-start)/distance));}
  function toggle(el,hidden) {
    const value=hidden?'hidden':'';
    if (el.style.visibility!==value) el.style.visibility=value;
  }
  // Scroll events already arrive in the browser's rendering cycle. No easing
  // loop keeps running after the user stops, or below the camera section.
  function render() {
    if (!active) return;
    const p=progress();
    if (previous===p) return;
    if (!native) {
      if (previous<1 || p<1) camera(Math.min(1,p)).forEach((pose,i)=>Object.assign(elements[i].style,pose));
      if (previous<0 || previous>1 || p>1)
        cards.forEach((card,i)=>Object.assign(card.style,cardPose(clamp((p-1)*2),i?1:-1)));
    }
    toggle(story,p>=.41); toggle(nav,p>=.5); toggle(cue,p>=.22);
    showPose(p);
    previous=p;
    if (!film && p>0 && p<1) planFilm(true);
  }
  function clear() {
    cancelFilmIdle();
    active=false; previous=-1;
    animations.splice(0).forEach(a=>a.cancel());
    if (film) {stopGreeting(film);film.canvas.remove();film=null;}
    image.removeAttribute('data-lx-film');
    reel.classList.remove('lx-on');
    for (const el of elements) el.style.transform=el.style.visibility=el.style.opacity='';
  }
  function layout(force) {
    resizeRAF=0;
    if (!force && priorWidth===innerWidth && (priorHeight===innerHeight || (phone && Math.abs(priorHeight-innerHeight)<175))) return;
    priorWidth=innerWidth; priorHeight=innerHeight;
    clear();
    if (still.matches || navigator.connection?.saveData) { cache=null; return; }
    phone=compact.matches;
    reel.classList.add('lx-on');
    const sr=stage.getBoundingClientRect(), br=story.getBoundingClientRect();
    const nr=nav.getBoundingClientRect(), cr=cue.getBoundingClientRect();
    const lastAction=get('.lx-channels').getBoundingClientRect();
    if (lastAction.bottom>cr.top-5 || (!phone && br.top+95<nr.bottom)) { clear(); return; }
    const bounds=reel.getBoundingClientRect(), hero=subject.getBoundingClientRect();
    height=sr.height; start=bounds.top+scrollY; distance=bounds.height-height;
    if (distance<1) { clear(); return; }
    shift=innerWidth/2-hero.left-hero.width/2;
    focusY=sr.top+height*.51-hero.top-hero.height*.69;
    active=true;
    image.setAttribute('data-lx-film','');
    native=bindTimeline();
    planFilm();
    render();
  }
  function scheduleLayout() {
    if (!resizeRAF) resizeRAF=requestAnimationFrame(()=>layout(false));
  }
  addEventListener('scroll',render,{passive:true});
  addEventListener('pageshow',render);
  addEventListener('resize',scheduleLayout,{passive:true});
  still.addEventListener('change',()=>layout(true));
  layout(true);
  if (document.fonts?.status==='loading') document.fonts.ready.then(()=>layout(true));
})();

/* Orbit chapters. Each animation belongs to the element entering the
   viewport, not the full page height; details can open without retiming
   the rest of the page. No extra scroll handler, ticker or scroll lock. */
(() => {
  'use strict';
  const main=document.querySelector('main');
  if (!main?.querySelector('.lx-reel')) return;
  const first=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  function svg(host,kind,viewBox,body) {
    const parent=first(host);
    if (!parent) return;
    parent.insertAdjacentHTML('beforeend',
      '<svg focusable="false" aria-hidden="true" class="lx-orbit-art lx-'+kind+'" viewBox="'+viewBox+'" fill="none">'+body+'</svg>');
  }
  first('.lx-shot')?.insertAdjacentHTML('afterbegin','<span class="lx-halo" aria-hidden="true"></span>');
  all('.lx-reel ~ section').forEach(el=>el.insertAdjacentHTML('beforeend','<span class="lx-wire" aria-hidden="true"><i></i></span>'));
  svg('.vao-kho .wrap','portals','0 0 488 154',`
    <defs>
      <linearGradient id="lx-orbit-thread" x2="1" y2=".3">
        <stop stop-color="#efa153"/><stop offset=".34" stop-color="#fff1b2"/>
        <stop offset=".73" stop-color="#7beaff"/><stop offset="1" stop-color="#9495ff"/>
      </linearGradient>
    </defs>
    <g stroke="url(#lx-orbit-thread)" stroke-linecap="round">
      <path d="M6 99 C120 200 307 -56 479 47" opacity=".5"/>
      <path class="lx-stream" d="M6 99 C120 200 307 -56 479 47" pathLength="100" stroke-dasharray="24 120" stroke-width="3"/>
      <path d="M12 91 C135 185 337 -65 480 57" opacity=".21"/>
    </g>
    <g class="lx-panel-a">
      <rect x="79" y="34" width="137" height="93" rx="14" fill="#372a64" stroke="#c0acff"/>
      <path d="M80 56H215" stroke="#8e78c7"/><circle cx="93" cy="46" r="3" fill="#ffbc75"/>
      <circle cx="104" cy="46" r="3" fill="#e0c7ff"/><circle cx="115" cy="46" r="3" fill="#69e1f7"/>
      <path d="M128 76 110 90 128 103M167 76 185 90 167 103M153 71 142 108" stroke="#f5edff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    </g>
    <g class="lx-panel-b">
      <path d="M300 25h57l28 29v59a12 12 0 0 1-12 12h-73a12 12 0 0 1-12-12V37a12 12 0 0 1 12-12" fill="#843f2a" stroke="#ffcb9d"/>
      <path d="M357 25v20q0 9 10 9h18" fill="#bb6950" stroke="#ffce9d"/>
      <path d="M308 58H341M308 74H365M308 90H354M308 106H332" stroke="#ffdeae" stroke-width="5" stroke-linecap="round"/>
      <circle cx="379" cy="104" r="21" fill="#ffc882"/><path d="m370 104 7 7 13-16" stroke="#522221" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <path d="M135 65 C108 178 421 153 435 34" stroke="url(#lx-orbit-thread)" opacity=".33"/>
    <circle cx="70" cy="37" r="3" fill="#ffcf74"/><circle cx="453" cy="67" r="5" fill="#a6e6ff"/>
  `);
  all('.vao-kho .cua').forEach(el=>el.insertAdjacentHTML('beforeend','<span class="lx-ring" aria-hidden="true"></span>'));
  svg('.kenh-dau','loop','0 0 555 330',`
    <g class="lx-front">
      <ellipse cx="282" cy="164" rx="272" ry="116" stroke="#9263c0" stroke-width="1.4" transform="rotate(-16 282 164)"/>
      <ellipse cx="282" cy="164" rx="256" ry="129" stroke="#289eb8" transform="rotate(9 282 164)"/>
      <circle cx="43" cy="97" r="9" fill="#3d95ca"/><circle cx="535" cy="164" r="11" fill="#f09a50"/>
    </g>
  `);
  svg('#wishlist .lx-ebook-shelf','airmail','0 0 282 185',`
    <ellipse cx="145" cy="162" rx="94" ry="9" fill="#51376f" opacity=".11"/>
    <g class="lx-envelope">
      <path d="m65 83 67-58a15 15 0 0 1 19 0l67 58v66c0 6-4 12-12 12H77q-12 0-12-12Z" fill="#4d3992"/>
      <g class="lx-paper">
        <path d="M82 36q28-9 58 4 25-12 60-4v85q-30-6-60 6-30-11-58-6Z" fill="#fff8ea" stroke="#ac81b3" stroke-width="1.5"/>
        <path d="M140 40v87" stroke="#bf9fba" stroke-width="1.3"/>
        <path d="M95 59h32M95 70h26M95 81h31M155 70h32M155 81h26" stroke="#735492" stroke-linecap="round" stroke-width="4"/>
        <path d="M156 52h28" stroke="#e88b49" stroke-linecap="round" stroke-width="7"/>
      </g>
      <path d="M65 83l76 46 77-46v66q0 12-12 12H77q-12 0-12-12Z" fill="#6453b6"/>
      <path d="m69 157 61-44q11-7 22 0l61 44q-1 4-8 4H77q-6 0-8-4" fill="#8674e2"/>
      <circle cx="141" cy="121" r="14" fill="#ffca78"/><path d="m135 121 5 5 8-9" stroke="#583354" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <path d="M85 67C-154 226 348 130 244 37" stroke="#509fc7" opacity=".46"/>
    <path class="lx-stream" d="M85 67C-154 226 348 130 244 37" stroke="#ea914e" stroke-width="2.6" pathLength="100" stroke-dasharray="27 120" stroke-linecap="round"/>
  `);
  svg('#tin .dau-muc','news','0 0 330 154',`
    <g stroke="#8164b8" stroke-width="1.5" opacity=".45">
      <circle cx="166" cy="76" r="67"/><circle cx="166" cy="76" r="48"/><circle cx="166" cy="76" r="26"/>
      <path d="M75 76h181M166 1v150"/>
    </g>
    <path class="lx-scan" d="M166 76 232 65A67 67 0 0 0 188 13Z" fill="#51c3dc" opacity=".64"/>
    <g class="lx-planet"><circle cx="166" cy="76" r="16" fill="#6247a1"/><circle cx="166" cy="76" r="7" fill="#ffc977"/></g>
    <circle cx="125" cy="100" r="6" fill="#df874d"/><circle cx="183" cy="56" r="5" fill="#3a8bba"/>
    <path d="M7 85h30l10-15 10 31 11-54 9 38h37M221 84h23l11-23 12 31 14-46 12 38h26" stroke="#8866c7" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  `);
  all('#tin .tin-gon>li').forEach(el=>el.insertAdjacentHTML('beforeend','<span class="lx-sweep" aria-hidden="true"></span>'));
  svg('main + footer','finale','0 0 940 320',`
    <g class="lx-encore">
      <ellipse cx="470" cy="157" rx="437" ry="119" stroke="url(#lx-orbit-thread)" opacity=".65" transform="rotate(-6 470 157)"/>
      <ellipse cx="470" cy="157" rx="423" ry="104" stroke="url(#lx-orbit-thread)" opacity=".49" transform="rotate(11 470 157)"/>
      <circle cx="117" cy="32" r="5" fill="#ffd28c"/><circle cx="866" cy="261" r="8" fill="#8fdcff"/>
      <circle cx="58" cy="217" r="3" fill="#f39b54"/><circle cx="844" cy="41" r="3" fill="#c8d8ff"/>
    </g>
  `);
  // Draw the constellation between the actual platform portraits, not
  // between labels. Read geometry only when this responsive grid resizes.
  const starList=first('.kenh');
  svg('.kenh','constellation','0 0 1 1',`
    <defs><linearGradient id="lx-cyan-route" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="#b3adff"/><stop offset=".52" stop-color="#b4f4ff"/><stop offset="1" stop-color="#8bd4ff"/>
    </linearGradient></defs>
    <path class="lx-route" fill="none" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="lx-comet" fill="none" pathLength="100" stroke-dasharray="15 115" stroke-width="2.4" stroke="url(#lx-cyan-route)" stroke-linecap="round"/>
  `);
  const starMap=first('.lx-constellation');
  if (starMap) {
    const stars=all('.kenh .av'), lines=starMap.querySelectorAll('path');
    let layoutPending=0;
    function relayoutStars() {
      layoutPending=0;
      const box=starList.getBoundingClientRect(), rows=new Map();
      if (!box.width || !box.height) return;
      const compact=matchMedia('(max-width:639px)').matches;
      for(const star of stars) {
        // offset* reads use unanimated layout positions.
        const card=star.closest('li'), col=card.offsetLeft+star.offsetLeft;
        const top=card.offsetTop+star.offsetTop;
        if(!rows.has(card.offsetTop)) rows.set(card.offsetTop,[]);
        rows.get(card.offsetTop).push([col+star.offsetWidth/2,top+star.offsetHeight/2]);
      }
      const outside=compact?-6:-10;
      let d='M'+outside+' -15';
      for (const points of rows.values()) {
        const y=points[0][1], lead=Math.max(y-(compact?40:61),0);
        d+='V'+(y+10);
        let branch='M'+outside+' '+(y+10);
        points.sort((a,b)=>a[0]-b[0]).forEach(([x,t],i)=>{
          branch+=(i===0?'Q'+(x*.54)+' '+lead+' '+x+' '+t:'Q'+(x-41)+' '+(t-21)+' '+x+' '+t);
        });
        d+=' '+branch;
        // Reposition the current point at the margin. Each branch ends at its
        // last real avatar; the invisible jump never crosses button copy.
        d+=' M'+outside+' '+(y+10);
      }
      starMap.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
      lines[0].setAttribute('d',d);
      lines[1].setAttribute('d',d);
    }
    function queueStars() {
      if (!layoutPending) layoutPending=requestAnimationFrame(relayoutStars);
    }
    if(window.ResizeObserver) new ResizeObserver(queueStars).observe(starList);
    else addEventListener('resize',queueStars,{passive:true});
    queueStars();
  }

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.ViewTimeline || !('rangeStart' in Animation.prototype) ||
      !CSS.supports('animation-range: cover 0% cover 50%') || navigator.connection?.saveData) return;
  const tracks=[];
  function play() {
    tracks.splice(0).forEach(a=>a.cancel());
    main.classList.remove('lx-motion');
    if (reduce.matches) return;
    const timelines=new Map();
    const bind=(target,source,frames,from=0,to=50)=>{
      if (!target || !source) return;
      if(!timelines.has(source)) timelines.set(source,new ViewTimeline({subject:source,axis:'block'}));
      const timeline=timelines.get(source);
      const anim=target.animate(frames,{timeline,rangeStart:'cover '+from+'%',rangeEnd:'cover '+to+'%',fill:'both'});
      tracks.push(anim);
      if(anim.timeline!==timeline) throw Error('Unsupported view timeline');
    };
    const tween=(el,subject,from,to,start=0,end=50)=>bind(el,subject,[{transform:from},{transform:to}],start,end);
    try {
      all('.lx-wire').forEach(el=>tween(el.firstElementChild,el.parentNode,'scaleY(0)','scaleY(1)',8,90));
      const portals=first('.lx-portals');
      tween(first('.lx-panel-a'),portals,'translate(98px,-32px) rotate(20deg) scale(.67)','translate(-4px,0) rotate(-9deg) scale(1)',0,44);
      tween(first('.lx-panel-b'),portals,'translate(-78px,-18px) rotate(-15deg) scale(.7)','translate(4px,0) rotate(9deg) scale(1)',0,47);
      all('.lx-stream').forEach(el=>bind(el,el.closest('svg'),[{strokeDashoffset:'24'},{strokeDashoffset:'-100'}],0,84));
      all('.lx-ring').forEach((el,i)=>tween(el,el.parentNode,'rotate('+(i?-79:79)+'deg) scale(.68)','rotate(0deg) scale(1)',0,57));
      all('.bang li').forEach((el,i)=>{
        const side=i%2?1:-1;
        tween(el.querySelector('img'),el,'translateX('+(side*41)+'%) rotate('+(side*13)+'deg)','translateX(0) rotate(0)',0,33);
        bind(el.querySelector('p'),el,[{scale:'.89',opacity:.72},{scale:'1.018',opacity:1,offset:.85},{scale:'1',opacity:1}],8,41);
      });
      const channel=first('.kenh-dau');
      tween(first('.kenh-dau img'),channel,'translateY(8%) scale(.92)','translateY(0) scale(1)',0,54);
      tween(first('.lx-front'),channel,'rotate(18deg) scale(.79)','rotate(-10deg) scale(1.02)',0,69);
      all('.kenh .av').forEach((el,i)=>bind(el,el.parentNode,
        [{scale:'.89'},{scale:'1.035',offset:.79},{scale:'1'}],i%3*3,32+i%3*3));
      all('.lx-comet').forEach(el=>bind(el,starList,[{strokeDashoffset:'26'},{strokeDashoffset:'-96'}],0,89));
      const mail=first('.lx-airmail');
      tween(first('.lx-envelope'),mail,'translateY(8px) rotate(-14deg) scale(.88)','translateY(0) rotate(4deg) scale(1)',0,48);
      bind(first('.lx-paper'),mail,[{transform:'translateY(42px) scale(.81,.6)'},{transform:'translateY(-17px) scale(1,1.04)',offset:.83},{transform:'translateY(-13px) scale(1)'}],8,53);
      tween(first('.nhip-noi img'),first('.nhip-noi'),'translateX(-30%) rotate(-6deg)','translateX(0) rotate(0)',0,45);
      tween(first('.lx-scan'),first('.lx-news'),'rotate(-200deg)','rotate(175deg)',0,94);
      bind(first('.lx-planet'),first('.lx-news'),[{scale:'.86'},{scale:'1.2'},{scale:'.86'}],10,80);
      all('.lx-sweep').forEach(el=>tween(el,el.parentNode,'scaleX(0)','scaleX(1)',5,56));

      tween(first('.lx-encore'),first('main + footer'),'rotate(-22deg) scale(.59)','rotate(0) scale(1)',0,34);
      main.classList.add('lx-motion');
    } catch {
      tracks.splice(0).forEach(a=>a.cancel());
    }
  }
  play();
  reduce.addEventListener('change',play);
})();

(() => {
  'use strict';
  const figure=document.querySelector('.lx-kt-figure');
  if (!figure || !('IntersectionObserver' in window) || navigator.connection?.saveData) return;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  if (reduced.matches) return;
  const arm=figure.querySelector('.lx-kt-arm');
  let visible=false,played=false;
  function rest(){figure.classList.remove('lx-kt-waving')}
  function tryWave() {
    if(!visible || played || reduced.matches || document.hidden || !arm.complete || !arm.naturalWidth) return;
    played=true;figure.classList.add('lx-kt-waving');
  }
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.55;
    if (visible) tryWave(); else {
      rest();
      if (played) observer.disconnect();
    }
  },{threshold:[0,.55]});
  observer.observe(figure);
  if(!arm.complete)arm.addEventListener('load',tryWave,{once:true});
  arm.addEventListener('animationend',rest);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)rest();else tryWave()});
  reduced.addEventListener('change',()=>{if(reduced.matches)rest();else tryWave()});
})();

(() => {
  const sky=document.querySelector('.lx-stage .lx-deepsky');
  if (!sky || !('IntersectionObserver' in window) || navigator.connection?.saveData) return;
  const stage=sky.closest('.lx-stage');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false;
  function syncSky() {
    const run=visible && !document.hidden && !reduced.matches;
    if(run)stage.classList.add('lx-sky-armed');
    stage.classList.toggle('lx-sky-running',run);
  }
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.16;
    syncSky();
  },{threshold:[0,.16]});
  observer.observe(sky);
  document.addEventListener('visibilitychange',syncSky);
  reduced.addEventListener('change',syncSky);
})();

/* A quick hello from each channel as its portrait reaches the constellation.
   Unobserve immediately: an avatar gets one beat, never a looping card. */
(() => {
  const avatars = document.querySelectorAll('.kenh .av');
  const quiet = matchMedia('(prefers-reduced-motion:reduce)');
  if (!avatars.length || quiet.matches || !('IntersectionObserver' in window) || navigator.connection?.saveData) return;
  const observer = new IntersectionObserver(entries => {
    let next = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .56) continue;
      const portrait = entry.target;
      observer.unobserve(portrait);
      if (quiet.matches || document.hidden) continue;
      portrait.style.setProperty('--stagger', (next++ * 135) + 'ms');
      portrait.classList.add('lx-awake');
    }
  }, {threshold:.56});
  for (const [i, avatar] of avatars.entries()) {
    const finish = e => {
      if (e.animationName !== 'lx-ping') return;
      avatar.classList.remove('lx-awake');
      avatar.removeEventListener('animationend',finish);
      avatar.removeEventListener('animationcancel',finish);
    };
    avatar.style.setProperty('--lean', i%2 ? '6deg' : '-6deg');
    avatar.addEventListener('animationend',finish);
    avatar.addEventListener('animationcancel',finish);
    observer.observe(avatar);
  }
})();
