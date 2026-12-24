(() => {
'use strict';
const registry=window.LynxSceneModules ||= Object.create(null);
const media='food/tach-story/';
const steps=[
 {label:'1 · Làm ướt',at:6,min:0,photo:'buoc-0.webp',alt:'Nước nóng rót từ vòi ấm đồng lên lớp bột cà phê đang nở trong phễu, nhìn từ trên xuống',note:'Rót từ giữa ra, làm ướt đều lớp bột rồi chờ bột nở.'},
 {label:'2 · Đợi nhỏ giọt',at:28,min:20,photo:'buoc-1.webp',alt:'Cà phê nhỏ từng giọt xuống bình thủy tinh eo gỗ, vòi ấm còn đọng giọt nước cuối',note:'Dừng tay, để nước rút qua giấy lọc xuống bình.'},
 {label:'3 · Rót ra tách',at:49,min:40,photo:'buoc-2.webp',alt:'Dòng cà phê đang rót vào tách sứ trắng',note:'Rót khi còn nóng, uống ngay ở quầy.'}
];
const shots=[
 {photo:'buoc-0',n:20,from:[.5,.5,1],to:[.52,.48,.72]},
 {photo:'buoc-1',n:20,from:[.4,.3,.8],to:[.4,.72,.62]},
 {sheet:'rot-tach',n:27}
];
const LAST=shots.reduce((n,s)=>n+s.n,0)-1;
const clamp=n=>Math.max(0,Math.min(LAST,Number(n)||0));
registry['ca-phe']=(hero,d,view,allowMotion)=>{
 const shot=hero.querySelector('.brew'),root=hero.closest('.presentation');
 if(!shot||!root)return ()=>{};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), phone=matchMedia('(max-width:750px)');
 const heroMedia=document.createElement('figure');
 heroMedia.className='tach-hero-still';
 heroMedia.innerHTML='<div class="tach-anh"><picture><source media="(max-width:750px)" srcset="'+media+'phin-sm.webp"><img src="'+media+'phin.webp" width="2400" height="1600" fetchpriority="high" alt="Cà phê vừa nhỏ xuống bình thủy tinh dưới phễu thép, cạnh ấm cổ ngỗng và một chiếc ly thép"></picture><img class="tach-loang" src="'+media+'phin-loang.webp" width="881" height="358" alt=""></div><figcaption>Ảnh: Thomas Martinsen</figcaption>';
 // Pha loãng hơn thì nước trong bình thật sáng dần sang màu hổ phách; mức đậm nhất là đúng tấm ảnh gốc.
 const brew=hero.querySelector('#brew'),doLoang=()=>heroMedia.style.setProperty('--loang',[1,.74,.5,.24,0][(Number(brew?.value)||3)-1]);
 brew?.addEventListener('input',doLoang);doLoang();
 const jump=document.createElement('a');jump.className='tach-hero-jump';jump.href='#tach-process';jump.textContent='Xem ba bước pha';
 view.classList.add('tach-view');shot.append(jump);hero.append(heroMedia);hero.classList.add('tach-native');
 const timeline=document.createElement('section');timeline.id='tach-process';timeline.className='tach-story';timeline.setAttribute('aria-labelledby','tach-process-title');
 timeline.innerHTML='<div class="tach-story-run"><div class="tach-story-deck"><div class="tach-story-head"><div><p class="tach-kicker">Chậm một nhịp ở quầy pha</p><h2 id="tach-process-title">Theo dòng cà phê.</h2></div><p class="tach-help">Chọn từng bước để xem ảnh. Bấm Phát mẻ pha nếu muốn xem chuyển động.</p></div><figure class="tach-story-visual"><div class="tach-shot"><img src="'+media+'buoc-0.webp" alt="'+steps[0].alt+'" width="1440" height="810" loading="lazy"><canvas aria-hidden="true" hidden></canvas></div><figcaption>Một mẻ pha ở Tách</figcaption></figure><div class="tach-steps" role="group" aria-label="Ba bước pha cà phê"></div><div class="tach-story-foot"><p><b class="tach-phase">1 · Làm ướt</b><br><span class="tach-note"></span></p><div class="tach-story-controls"><label class="tach-range">Vị trí trong mẻ pha<input type="range" min="0" max="'+LAST+'" value="0" step="1"></label><button type="button" class="tach-play">Phát mẻ pha</button><button type="button" class="tach-follow" hidden>Theo cuộn</button></div></div></div></div>';
 root.after(timeline);
 queueMicrotask(()=>{if(timeline.isConnected&&root.isConnected)root.after(timeline);});
 const walk=timeline.querySelector('.tach-story-run'),deck=timeline.querySelector('.tach-story-deck');
 const source=timeline.querySelector('.tach-shot img'),canvas=timeline.querySelector('.tach-shot canvas'),film=window.LynxFootage(canvas,media,shots,()=>{if(active)draw(frame);});
 const controls=timeline.querySelector('.tach-steps'),range=timeline.querySelector('input'),play=timeline.querySelector('.tach-play'),follow=timeline.querySelector('.tach-follow'),help=timeline.querySelector('.tach-help');
 let active=true, vis=false, frame=0, chosen=-1, manual=false, request=0, playID=0, origin=0, started=false;
 const motion=()=>active&&!reduce.matches&&allowMotion()&&!document.hidden;
 function draw(n){
  if(!started||!motion()){canvas.hidden=true;source.hidden=false;return;}
  if((vis||manual)&&film.draw(n)){canvas.hidden=false;source.hidden=true;}
 }
 function reflect(n){
  frame=Math.round(clamp(n));range.value=String(frame);timeline.dataset.tachFrame=String(frame);
  const p=frame>=steps[2].min?2:frame>=steps[1].min?1:0;range.setAttribute('aria-valuetext',steps[p].label);
  if(chosen!==p){
   chosen=p;source.src=media+steps[p].photo;source.alt=steps[p].alt;
   timeline.querySelector('.tach-phase').textContent=steps[p].label;
   timeline.querySelector('.tach-note').textContent=steps[p].note;
   for(const [i,b] of [...controls.children].entries())b.setAttribute('aria-pressed',String(i===p));
  }
  draw(frame);
 }
 function sync(){
  request=0;
  if(!started||manual||playID||phone.matches||!vis||!motion())return;
  const d=walk.offsetHeight-deck.offsetHeight,y=walk.getBoundingClientRect().top;
  reflect(d>0?(72-y)/d*LAST:0);
 }
 const queue=()=>{if(!request)request=requestAnimationFrame(sync);};
 function stop(){
  if(playID)cancelAnimationFrame(playID);playID=0;origin=0;play.textContent='Phát mẻ pha';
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
 play.addEventListener('click',()=>{
  if(playID){stop();return;}
  if(!motion())return;
  manual=true;follow.hidden=phone.matches;updateHelp();play.textContent='Dừng mẻ pha';reflect(0);
  const run=now=>{
   if(!motion()||!vis){stop();return;}
   origin ||= now;
   const n=Math.floor((now-origin)/95);
   reflect(n);
   if(n>=LAST){stop();return;}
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
  help.textContent=reduce.matches?'Đang giảm chuyển động. Chọn một bước để xem ảnh.':!phone.matches&&motion()?'Cuộn trang để xem mẻ pha, hoặc chọn từng bước bên dưới.':'Chọn từng bước, hoặc bấm Phát mẻ pha để xem chuyển động.';
 }
 function syncPolicy(){
  started=motion();if(!started){stop();manual=false;}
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
 return ()=>{active=false;view.classList.remove('tach-view');stop();film.stop();cancelAnimationFrame(request);watcher.disconnect();onMut.disconnect();removeEventListener('scroll',queue);removeEventListener('resize',queue);document.removeEventListener('visibilitychange',syncPolicy);reduce.removeEventListener('change',syncPolicy);phone.removeEventListener('change',syncPolicy);timeline.remove();};
};
})();
