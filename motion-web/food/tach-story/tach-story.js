(() => {
'use strict';
const registry=window.LynxSceneModules ||= Object.create(null);
const media='food/tach-story/';
const steps=[
 {label:'1 · Làm ướt',at:5,min:0,photo:'brew-0.webp',alt:'Ấm đồng vừa rót dòng nước đầu vào phễu',note:'Làm ướt đều lớp bột rồi chờ bột nở.'},
 {label:'2 · Rót đều',at:20,min:13,photo:'brew-1.webp',alt:'Dòng nước chạm vào phễu khi ấm nghiêng',note:'Nghiêng ấm để giữ dòng nhỏ, không chạm thành giấy.'},
 {label:'3 · Đợi nhỏ giọt',at:37,min:30,photo:'brew-2.webp',alt:'Cà phê dâng trong bình khi lượng nước cuối đi qua phễu',note:'Dựng ấm lên; cà phê còn tiếp tục nhỏ xuống bình.'}
];
const clamp=n=>Math.max(0,Math.min(39,Number(n)||0));
registry['ca-phe']=(hero,d,view,allowMotion)=>{
 const shot=hero.querySelector('.brew'),root=hero.closest('.presentation');
 if(!shot||!root)return ()=>{};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), phone=matchMedia('(max-width:750px)');
 const heroMedia=document.createElement('figure');
 heroMedia.className='tach-hero-still';
 heroMedia.innerHTML='<div class="tach-hero-media"><span aria-hidden="true">Ấm đồng · Phễu gốm · Bình thủy tinh</span><img src="'+media+'brew-1.webp" width="640" height="360" fetchpriority="high" alt="Một dòng nước nhỏ đi từ ấm đồng vào phễu gốm, trên bình cà phê thủy tinh"></div><figcaption>Minh họa 3D · Ấm đồng, phễu gốm và bình thủy tinh</figcaption>';
 const jump=document.createElement('a');jump.className='tach-hero-jump';jump.href='#tach-process';jump.textContent='Xem ba bước pha';
 shot.append(jump);hero.append(heroMedia);hero.classList.add('tach-native');
 const timeline=document.createElement('section');timeline.id='tach-process';timeline.className='tach-story';timeline.setAttribute('aria-labelledby','tach-process-title');
 timeline.innerHTML='<div class="tach-story-run"><div class="tach-story-deck"><div class="tach-story-head"><div><p class="tach-kicker">Chậm một nhịp ở quầy pha</p><h2 id="tach-process-title">Theo dòng nước.</h2></div><p class="tach-help">Chọn từng bước để xem ảnh. Bấm Phát mẻ pha nếu muốn xem chuyển động.</p></div><figure class="tach-story-visual"><div class="tach-shot"><img src="'+media+'brew-0.webp" alt="'+steps[0].alt+'" width="640" height="360" loading="lazy"><canvas width="640" height="360" aria-hidden="true" hidden></canvas></div><figcaption>Minh họa 3D · Một mẻ pha ở Tách</figcaption></figure><div class="tach-steps" role="group" aria-label="Ba bước pha cà phê"></div><div class="tach-story-foot"><p><b class="tach-phase">1 · Làm ướt</b><br><span class="tach-note"></span></p><div class="tach-story-controls"><label class="tach-range">Vị trí trong mẻ pha<input type="range" min="0" max="39" value="0" step="1"></label><button type="button" class="tach-play">Phát mẻ pha</button><button type="button" class="tach-follow" hidden>Theo cuộn</button></div></div></div></div>';
 root.after(timeline);
 queueMicrotask(()=>{if(timeline.isConnected&&root.isConnected)root.after(timeline);});
 const walk=timeline.querySelector('.tach-story-run'),deck=timeline.querySelector('.tach-story-deck');
 const source=timeline.querySelector('.tach-shot img'),canvas=timeline.querySelector('.tach-shot canvas'),ctx=canvas.getContext('2d');
 const controls=timeline.querySelector('.tach-steps'),range=timeline.querySelector('input'),play=timeline.querySelector('.tach-play'),follow=timeline.querySelector('.tach-follow'),help=timeline.querySelector('.tach-help');
 let active=true, vis=false, frame=0, chosen=-1, manual=false, request=0, playID=0, origin=0, started=false, pending=false, ticket=0;
 const sheets=new Map(), ready=new Map();
 const motion=()=>active&&!reduce.matches&&allowMotion()&&!document.hidden;
 function sheet(g){
  if(!started||!motion()||g<0||g>4||sheets.has(g))return ready.get(g);
  const img=new Image();sheets.set(g,img);img.decoding='async';
  const done=new Promise(resolve=>{
   img.onload=()=>{if(active&&Math.floor(frame/8)===g)draw(frame);resolve(true);};
   img.onerror=()=>{sheets.delete(g);ready.delete(g);resolve(false);};
   img.src=media+'brew-pose-'+g+'.webp';
  });
  ready.set(g,done);return done;
 }
 function drawTo(c,ct,n,poster){
  if(!ct)return false;
  const i=n%8,img=sheets.get(Math.floor(n/8));
  if(!img?.complete||!img.naturalWidth)return false;
  ct.drawImage(img,(i%4)*640,Math.floor(i/4)*360,640,360,0,0,640,360);
  c.hidden=false;poster.hidden=true;return true;
 }
 function draw(n){
  if(!started||reduce.matches||!motion()){canvas.hidden=true;source.hidden=false;return;}
  if(!drawTo(canvas,ctx,n,source)){canvas.hidden=true;source.hidden=false;}
 }
 function reflect(n){
  frame=Math.round(clamp(n));range.value=String(frame);timeline.dataset.tachFrame=String(frame);
  const p=frame>=30?2:frame>=13?1:0;range.setAttribute('aria-valuetext',steps[p].label);
  if(chosen!==p){
   chosen=p;source.src=media+steps[p].photo;source.alt=steps[p].alt;
   timeline.querySelector('.tach-phase').textContent=steps[p].label;
   timeline.querySelector('.tach-note').textContent=steps[p].note;
   for(const [i,b] of [...controls.children].entries())b.setAttribute('aria-pressed',String(i===p));
  }
  if(started&&motion()&&(vis||manual)){
   const g=Math.floor(frame/8);sheet(g);
   if(!phone.matches&&frame%8>4)sheet(g+1);
   if(!phone.matches&&frame%8<2)sheet(g-1);
  }
  draw(frame);
 }
 function sync(){
  request=0;
  if(!started||manual||pending||playID||phone.matches||!vis||!motion())return;
  const d=walk.offsetHeight-deck.offsetHeight,y=walk.getBoundingClientRect().top;
  reflect(d>0?(72-y)/d*39:0);
 }
 const queue=()=>{if(!request)request=requestAnimationFrame(sync);};
 function stop(){
  if(playID)cancelAnimationFrame(playID);playID=0;origin=0;pending=false;ticket++;play.textContent='Phát mẻ pha';
 }
 function choose(n){
  stop();manual=true;follow.hidden=phone.matches||!motion()||!started;reflect(n);
 }
 steps.forEach((s,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=s.label;
  b.addEventListener('click',()=>choose(s.at));controls.append(b);
 });
 range.addEventListener('input',()=>choose(range.value));
 follow.addEventListener('click',()=>{if(!started||!motion())return;manual=false;follow.hidden=true;range.focus();updateHelp();queue();});
 play.addEventListener('click',async()=>{
  if(playID||pending){stop();return;}
  if(!motion())return;
  started=true;pending=true;manual=true;follow.hidden=phone.matches;
  timeline.classList.remove('tach-static');updateHelp();play.textContent='Hủy phát';const runTicket=++ticket;
  const results=await Promise.all([0,1,2,3,4].map(sheet));
  if(!active||runTicket!==ticket)return;
  if(!motion()||!vis||results.some(ok=>!ok)){stop();return;}
  pending=false;play.textContent='Dừng mẻ pha';reflect(0);
  const run=now=>{
   if(!motion()||!vis){stop();return;}
   origin ||= now;
   const n=Math.floor((now-origin)/118);
   reflect(n);
   if(n>=39){stop();return;}
   playID=requestAnimationFrame(run);
  };
  playID=requestAnimationFrame(run);
 });
 const watcher=new IntersectionObserver(([e])=>{
  vis=e.isIntersecting;
  if(!vis)stop();else {reflect(frame);queue();}
 },{rootMargin:'60px 0px'});
 watcher.observe(deck);
 function updateHelp(){
  help.textContent=reduce.matches?'Đang giảm chuyển động. Chọn một bước để xem ảnh.':started&&!phone.matches?'Muốn điều khiển bằng cuộn? Chọn Theo cuộn sau khi phát.':'Chọn từng bước để xem ảnh. Bấm Phát mẻ pha nếu muốn xem chuyển động.';
 }
 function syncPolicy(){
  if(!motion()){stop();manual=false;started=false;}
  timeline.classList.toggle('tach-static',!motion()||!started);
  play.hidden=!motion();follow.hidden=phone.matches||!motion()||!started||!manual;
  if(reduce.matches){canvas.hidden=true;source.hidden=false;}
  updateHelp();reflect(frame);queue();
 }
 const onMut=new MutationObserver(syncPolicy);
 onMut.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 onMut.observe(document.body,{attributes:true,attributeFilter:['class']});
 jump.addEventListener('click',e=>{
  e.preventDefault();deck.tabIndex=-1;deck.focus({preventScroll:true});timeline.scrollIntoView({block:'start',behavior:motion()?'smooth':'instant'});
 });
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
 document.addEventListener('visibilitychange',syncPolicy);
 reduce.addEventListener('change',syncPolicy);phone.addEventListener('change',syncPolicy);
 syncPolicy();
 return ()=>{active=false;stop();cancelAnimationFrame(request);watcher.disconnect();onMut.disconnect();removeEventListener('scroll',queue);removeEventListener('resize',queue);document.removeEventListener('visibilitychange',syncPolicy);reduce.removeEventListener('change',syncPolicy);phone.removeEventListener('change',syncPolicy);timeline.remove();};
};
})();
