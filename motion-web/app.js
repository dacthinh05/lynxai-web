'use strict';
const $=(selector,parent=document)=>parent.querySelector(selector);
const $$=(selector,parent=document)=>[...parent.querySelectorAll(selector)];
const ui={library:$('#library'),view:$('#view'),cards:$('#cards'),filters:$('#filters'),search:$('#search'),favorites:$('#favorites'),count:$('#count')};
const glyphs={
 open:'<path d="M7 17 17 7M9 7h8v8"/>',
 play:'<path d="M7 5v14l11-7Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="2.6"/>',
 heart:'<path d="M12 21 4 13C-2 7 6-1 12 6 18-1 26 7 20 13Z"/>',
 close:'<path d="M5 5 19 19M19 5 5 19"/>'
};
const signatures={forme:['Thử bộ phối','.outfit-lab'],bep:['Chọn món','.deep-bep'],gian:['Mở mặt bằng','.deep-gian'],vay:['Xem lịch trình','.story-offers'],'lua-bac':['Thử nhẫn','#nhan']};
const icon=k=>'<svg '+(k==='heart'?'class="fav-icon" ':'')+'aria-hidden="true" viewBox="0 0 24 24">'+glyphs[k]+'</svg>';
let picks=new Set();
try{ picks=new Set(JSON.parse(localStorage.getItem('lynx-motion-picks-v1')||'[]').filter(k=>models.some(d=>d.id===k))); }catch{}
const media=matchMedia('(prefers-reduced-motion: reduce)');
const scroll3dIds=new Set(['tach-lop-chip-3d','hanh-lang-khong-gian-3d','khoi-cau-mang-luoi-3d']);
const webglIds=new Set(['bao-tang-anh-sang','nep-noi-that','loi-xe','gom-moc','mai-nang']);
const shelfOrder=[
 'tach-lop-chip-3d','hanh-lang-khong-gian-3d','khoi-cau-mang-luoi-3d',
 'bao-tang-anh-sang','kinh-kin','nep-noi-that','ca-phe',
 'loi-xe','phong-anh-phien','gom-moc','mai-nang',
 'nha-thu-cung','hat-dam','tuyen-hang'
];
const shelf=shelfOrder.map(id=>models.find(d=>d.id===id)).filter(Boolean);
const studioFilters=[
 {id:'all',label:'Tất cả',match:()=>true},
 {id:'3d',label:'3D Cuộn trang',match:d=>scroll3dIds.has(d.id)},
 {id:'product',label:'Sản phẩm & Phần cứng',match:d=>['tech','shop','design'].includes(d.cat)},
 {id:'space',label:'Triển lãm & Không gian',match:d=>['event','service'].includes(d.cat)},
 {id:'brand',label:'Thương hiệu & Biên tập',match:d=>['life','food'].includes(d.cat)}
];
const cardNodes=new Map();
let sectionHead3d=null,sectionHeadAll=null;
let previewTarget=null,preferredPreview=null,previewRAF=0,previewSerial=0;
const previewStates=new WeakMap();
const previewData=frame=>{
 if(!previewStates.has(frame))previewStates.set(frame,{hold:false,done:false,failed:false,time:0,wants:false,attempt:0});
 return previewStates.get(frame);
};
let paused=false,cat='all',onlyPicks=false,removeHandlers=()=>{},active=null,oldY=0,focusId='',openedFromLibrary=false;
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
const star=d=>'<button type="button" class="star" data-save="'+d.id+'" aria-label="Lưu '+d.name+'" aria-pressed="'+picks.has(d.id)+'">'+icon('heart')+'</button>';
const group=(d,i)=>d.options.map((v,n)=>'<button data-select="'+n+'" aria-pressed="'+(n===i)+'">'+v+'</button>').join('');
function techBadgeLabel(d){
 if(scroll3dIds.has(d.id))return '3D Cuộn trang';
 if(webglIds.has(d.id))return 'WebGL 3D';
 return 'Motion UI';
}
function stage(d,mini){
 const frame=document.createElement('div');
 frame.className='scene '+d.id;
 frame.dataset.choice=d.initial||0;
 frame.innerHTML=d.art.map((img,i)=>'<div class="pane pane'+i+(i===(d.initial&&d.art.length>1?d.initial:0)?' on':'')+'"><img '+(mini?'loading="lazy" ':'')+'alt="" decoding="async" src="assets/'+img+(mini?'-sm':'')+'.webp"></div>').join('')+d.scene;
 if(d.options)$('[data-options]',frame).innerHTML=group(d,d.initial||0);
 if(d.notes&&$('[data-key="note"]',frame))$('[data-key="note"]',frame).textContent=d.notes[0];
 if(mini){
  frame.inert=true;frame.setAttribute('aria-hidden','true');
  $$('[id]',frame).forEach(x=>x.removeAttribute('id'));
  $$('[for]',frame).forEach(x=>x.removeAttribute('for'));
 }
 if(d.id==='mono')spectrum(frame,1);
 if(d.id==='gom')chart(frame,2,1);
 return frame;
}
function spectrum(frame,i){
 $$('.eq i',frame).forEach((x,n)=>x.style.setProperty('--level',(12+Math.max(0,65-5*Math.abs(n-[3,10,15][i]))+14*Math.sin(n*9))+'%'));
}
function chart(frame,amount,term){
 $$('.chart i',frame).forEach((x,n)=>{x.style.height=(10+(n+1)*5*(.65+amount/20)*(1+term*.18))+'%';x.style.transitionDelay=n*16+'ms'});
}
const allowMotion=()=>!paused&&!media.matches;

/* Hero Spotlight Stage */
const stageEl={
 viewport:$('#stage-viewport'),
 poster:$('#stage-poster'),
 video:$('#stage-video'),
 url:$('#stage-url'),
 tag:$('#stage-tag'),
 name:$('#stage-name'),
 open:$('#stage-open'),
 switcher:$('#stage-switcher')
};
const stagePicks={
 'tach-lop-chip-3d':{tag:'3D CUỘN TRANG · PHẦN CỨNG AI',name:'Lõi AI · Tách Lớp 3D',url:'lynxai.vn/motion-web/bo-suu-tap/tach-lop-chip-3d/',href:'bo-suu-tap/tach-lop-chip-3d/',poster:'bo-suu-tap/tach-lop-chip-3d/poster.webp',video:'bo-suu-tap/tach-lop-chip-3d/preview.mp4'},
 'hanh-lang-khong-gian-3d':{tag:'3D CUỘN TRANG · TRIỂN LÃM KHÔNG GIAN',name:'Trục Z · Hành Lang 3D',url:'lynxai.vn/motion-web/bo-suu-tap/hanh-lang-khong-gian-3d/',href:'bo-suu-tap/hanh-lang-khong-gian-3d/',poster:'bo-suu-tap/hanh-lang-khong-gian-3d/poster.webp',video:'bo-suu-tap/hanh-lang-khong-gian-3d/preview.mp4'},
 'khoi-cau-mang-luoi-3d':{tag:'3D CUỘN TRANG · TRÍ TUỆ NHÂN TẠO',name:'Mạng Lõi · Khối Cầu 3D',url:'lynxai.vn/motion-web/bo-suu-tap/khoi-cau-mang-luoi-3d/',href:'bo-suu-tap/khoi-cau-mang-luoi-3d/',poster:'bo-suu-tap/khoi-cau-mang-luoi-3d/poster.webp',video:'bo-suu-tap/khoi-cau-mang-luoi-3d/preview.mp4'},
 'bao-tang-anh-sang':{tag:'WEBGL 3D · TRIỂN LÃM NGHỆ THUẬT',name:'Nhà Quầng · Bảo tàng ánh sáng',url:'lynxai.vn/motion-web/bo-suu-tap/bao-tang-anh-sang/',href:'bo-suu-tap/bao-tang-anh-sang/',poster:'bo-suu-tap/bao-tang-anh-sang/poster.webp',video:'bo-suu-tap/bao-tang-anh-sang/preview.mp4'}
};
function syncHeroStageVideo(){
 if(!stageEl.video||!stageEl.viewport)return;
 if(!allowMotion()||ui.library.hidden||document.hidden){
  stageEl.video.pause();
  stageEl.viewport.classList.remove('video-live');
  return;
 }
 stageEl.video.muted=true;stageEl.video.playsInline=true;
 const p=stageEl.video.play();
 if(p&&typeof p.then==='function'){
  p.then(()=>{if(allowMotion())stageEl.viewport.classList.add('video-live');}).catch(()=>{});
 }
}
function setHeroStage(id){
 const item=stagePicks[id];
 if(!item||!stageEl.viewport)return;
 stageEl.viewport.classList.remove('video-live');
 stageEl.poster.src=item.poster;
 stageEl.poster.alt='Xem trước '+item.name;
 stageEl.url.textContent=item.url;
 stageEl.tag.textContent=item.tag;
 stageEl.name.textContent=item.name;
 stageEl.open.href=item.href;
 $$('[data-stage-id]',stageEl.switcher).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stageId===id)));
 if(stageEl.video.getAttribute('src')!==item.video){
  stageEl.video.src=item.video;
  stageEl.video.load();
 }
 syncHeroStageVideo();
}
if(stageEl.video){
 stageEl.video.addEventListener('playing',()=>{if(allowMotion())stageEl.viewport.classList.add('video-live');});
 stageEl.video.addEventListener('loadeddata',()=>{if(allowMotion())syncHeroStageVideo();});
}

function applyMotion(){
 const allow=allowMotion();
 document.documentElement.classList.toggle('paused',!allow);
 $$('[data-motion]').forEach(b=>{
  const label=media.matches?'Đang giảm chuyển động':allow?'Dừng chuyển động':'Bật chuyển động';
  b.innerHTML=icon(allow?'pause':'play')+'<span>'+label+'</span>';b.setAttribute('aria-label',label);b.disabled=media.matches;b.title=media.matches?'Đã tôn trọng cài đặt giảm chuyển động của thiết bị':label;
 });
 syncHeroStageVideo();
 syncPreviews();
}
function visibleFraction(p){
 const b=p.getBoundingClientRect(),w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
 return b.width&&b.height?Math.max(0,Math.min(w,b.right)-Math.max(0,b.left))*Math.max(0,Math.min(h,b.bottom)-Math.max(0,b.top))/(b.width*b.height):0;
}
function queuePreviews(){
 if(!previewRAF)previewRAF=requestAnimationFrame(()=>{previewRAF=0;syncPreviews();});
}
function showCardPlayer(p){
 const card=p.closest('.card'),m=$('.card-play',card),s=previewData(p),v=$('video',p);
 if(!m)return;
 const playing=s.wants&&!v.paused&&!v.ended&&v.readyState>=2;
 const loading=s.wants&&!playing;
 const label=playing?'Tạm dừng':loading?'Đang tải':s.failed?'Thử lại':s.done?'Phát lại':'Phát video';
 m.innerHTML=icon(playing?'pause':'play');
 m.setAttribute('aria-pressed',String(playing));
 m.setAttribute('aria-busy',String(loading));
 m.setAttribute('aria-label',(loading?'Dừng tải':label)+' '+$('.card-body h2',card).textContent);
 m.title=label;
 m.disabled=!allowMotion();
}
function releasePreview(p){
 const v=$('video',p),s=previewData(p);
 s.wants=false;s.attempt=0;
 if(v.hasAttribute('src')){
  if(!v.ended&&v.currentTime>0)s.time=v.currentTime;
  v.pause();v.removeAttribute('src');v.load();
 }
 p.classList.remove('playing','moving');showCardPlayer(p);
}
function activatePreview(p){
 const v=$('video',p),s=previewData(p);
 if(s.done||s.failed||s.hold){
  s.attempt=0;s.wants=false;v.pause();
  p.classList.toggle('playing',!s.failed&&v.readyState>=2);
  p.classList.remove('moving');showCardPlayer(p);return;
 }
 s.wants=true;p.classList.add('moving');
 v.muted=true;v.defaultMuted=true;v.playsInline=true;
 if(!v.hasAttribute('src'))v.src=v.dataset.src;
 if(v.paused&&!s.attempt){
  const token=++previewSerial;s.attempt=token;
  v.play().catch(error=>{
   if(error.name==='AbortError'||s.attempt!==token||!s.wants)return;
   s.failed=true;releasePreview(p);
  }).finally(()=>{if(s.attempt===token)s.attempt=0;});
 }
 showCardPlayer(p);
}
function syncPreviews(){
 const frames=$$('.card .poster',ui.cards);
 const can=allowMotion()&&!ui.library.hidden&&!document.hidden;
 $('#legend').textContent=!allowMotion()?'Chuyển động đang tắt':'Xem trước 60fps · Không tiếng';
 let chosen=null,best=-Infinity;
 if(can){
  for(const p of frames){
   if(p.closest('.card').hidden)continue;
   const shown=visibleFraction(p);
   if(shown<(preferredPreview===p ? .04 : previewTarget===p ? .13 : .27))continue;
   const b=p.getBoundingClientRect(),h=document.documentElement.clientHeight;
   const score=shown+(preferredPreview===p?10:0)+(previewTarget===p ? .11 : 0)-.16*Math.abs((b.top+b.bottom)/2-h*.48)/h;
   if(score>best){best=score;chosen=p;}
  }
  if(preferredPreview&&chosen!==preferredPreview)preferredPreview=null;
 }
 previewTarget=chosen;
 for(const p of frames)if(p!==chosen)releasePreview(p);
 if(chosen)activatePreview(chosen);
}
const io='IntersectionObserver' in window?new IntersectionObserver(queuePreviews,{threshold:[0,.14,.28,.75]}):null;
const approvedCameraTeasers=Object.freeze({"mono":{"poster":"pilot-media/mono-cam/poster.webp?v=mg-camera-1","clip":"pilot-media/mono-cam/clip.mp4?v=mg-camera-1"},"gom":{"poster":"pilot-media/gom-cam/poster.webp?v=mg-camera-1","clip":"pilot-media/gom-cam/clip.mp4?v=mg-camera-1"},"tulip":{"clip":"assets/clip-tulip.mp4?v=stage-depth-5"},"forme":{"clip":"assets/clip-forme.mp4?v=forme-physical-2"},"stillwild":{"poster":"assets/stillwild-cinematic-poster.webp?v=card-playback-1","clip":"assets/stillwild.mp4?v=physical-1"},"afterlight":{"poster":"assets/afterlight-cinematic-poster.webp?v=card-playback-1","clip":"assets/afterlight.mp4?v=physical-1"},"afterhours":{"poster":"assets/afterhours.webp?v=stage-depth-5","clip":"assets/afterhours.mp4?v=stage-depth-5"},"ca-phe":{"clip":"assets/tach-native-card.mp4?v=card-native-1","poster":"assets/tach-native-card.webp?v=card-native-1"},"apex":{"clip":"assets/apex-native-card.mp4?v=card-native-1","poster":"assets/apex-native-card.webp?v=card-native-1"}});

function gallery(){
 ui.filters.innerHTML=studioFilters.map(f=>{
  const total=shelf.filter(f.match).length;
  return '<button type="button" data-cat="'+f.id+'" aria-pressed="'+(f.id==='all')+'">'+f.label+' <span class="pill-count">('+total+')</span></button>';
 }).join('');

 sectionHead3d=document.createElement('div');
 sectionHead3d.className='showcase-section-head';
 sectionHead3d.innerHTML='<div><span class="section-kicker">01 · TIÊU ĐIỂM 3D CUỘN TRANG</span><h2>Trải nghiệm <em>WebGL 3D</em> mới nhất</h2></div><p class="section-sub">Ba mẫu cuộn trang 3D chiều sâu, chạy mượt 60fps trên máy tính và điện thoại.</p>';

 sectionHeadAll=document.createElement('div');
 sectionHeadAll.className='showcase-section-head is-secondary';
 sectionHeadAll.innerHTML='<div><span class="section-kicker">02 · BỘ SƯU TẬP MOTION WEB</span><h2>Thư viện mẫu <em>đa ngành</em></h2></div><p class="section-sub">Mở từng mẫu để thử tương tác trực tiếp: xoay sản phẩm, chọn cấu hình, đặt lịch và xem chuyển cảnh.</p>';

 ui.cards.append(sectionHead3d);
 let insertedSecondary=false;

 shelf.forEach(d=>{
  if(!scroll3dIds.has(d.id)&&!insertedSecondary){
   ui.cards.append(sectionHeadAll);
   insertedSecondary=true;
  }
  const card=document.createElement('article');
  card.className='card'+(scroll3dIds.has(d.id)?' is-3d':'');
  card.dataset.id=d.id;
  card.dataset.featured=String(featured.includes(d.id));
  if(d.batch){card.dataset.batch='yes';card.dataset.lead=String(Boolean(d.lead));}
  const url=d.path||(d.character?'characters/'+d.id+'/index.html':d.archive?'./'+d.id+'/index.html':'#mau/'+d.id);
  const attrs='href="'+url+'" '+(d.archive&&!d.path?'target="_blank" rel="noopener"':(d.character||d.path)?'':'data-demo="'+d.id+'"');
  const summaryText=d.batch?d.hint:'Thử đổi độ đậm và theo dõi tỷ lệ cà phê, nước trong ly.';
  const ctaLabel=d.batch?d.cta:'Trải nghiệm';

  card.innerHTML=
   '<div class="poster">'+
    '<a class="poster-target" '+attrs+' aria-label="Mở demo '+d.name+(d.archive&&!d.path?' (tab mới)':'')+'"></a>'+
    '<span class="card-tech-badge">'+techBadgeLabel(d)+'</span>'+
    '<div class="card-media-actions">'+
     '<button type="button" class="card-play" data-play-teaser="" aria-pressed="false" aria-label="Phát video '+d.name+'">'+icon('play')+'</button>'+
     star(d)+
    '</div>'+
   '</div>'+
   '<div class="card-body">'+
    '<div class="card-industry">'+d.industry+'</div>'+
    '<h2><a '+attrs+'>'+d.name+'</a></h2>'+
    '<p class="batch-card-summary">'+summaryText+'</p>'+
    '<div class="card-foot">'+
     '<a class="detail" '+attrs+' aria-label="'+ctaLabel+' · '+d.name+'"><span>'+ctaLabel+'</span>'+icon('open')+'</a>'+
    '</div>'+
   '</div>';

  const poster=$('.poster',card);
  const promo=featured.includes(d.id)?'feature-'+d.id:d.id==='pace'?'pace-tour':d.id==='forme'?'forme-lookbook':null;
  const upgradedMedia=approvedCameraTeasers[d.id];
  if(d.batch||upgradedMedia?.poster){
   const still=document.createElement('img');still.className='still';still.alt='';still.decoding='async';still.loading='lazy';still.width=896;still.height=504;still.src=upgradedMedia?.poster||d.poster;poster.prepend(still);
  }else if(d.archive||d.character||d.path||promo){
   poster.insertAdjacentHTML('afterbegin','<img class="still" '+(featured.includes(d.id)?'':'loading="lazy" ')+'decoding="async" width="896" height="504" alt="" src="assets/'+(promo||d.id)+(d.archive&&!d.path?'-poster':'')+'.webp">');
  }else poster.prepend(stage(d,true));
  poster.insertAdjacentHTML('beforeend','<video class="preview-video" muted playsinline aria-hidden="true" preload="none" tabindex="-1" data-src="assets/'+((d.archive||d.character||d.path)?d.id:'clip-'+d.id)+'.mp4"></video>');
  const clip=$('video',poster);
  if(d.batch)clip.dataset.src=d.preview;
  else if(upgradedMedia?.clip)clip.dataset.src=upgradedMedia.clip;

  clip.addEventListener('loadedmetadata',()=>{
   const s=previewData(poster);
   if(s.time>0&&s.time<clip.duration-.15){clip.currentTime=s.time;s.time=0;}
  });
  clip.addEventListener('playing',()=>{
   if(!previewData(poster).wants){clip.pause();return;}
   poster.classList.add('playing');showCardPlayer(poster);
  });
  clip.addEventListener('pause',()=>showCardPlayer(poster));
  clip.addEventListener('ended',()=>{
   const state=previewData(poster);state.done=true;state.time=0;state.wants=false;poster.classList.remove('moving');showCardPlayer(poster);
  });
  clip.addEventListener('error',()=>{
   if(!clip.hasAttribute('src'))return;
   previewData(poster).failed=true;
   releasePreview(poster);
  });

  card.addEventListener('mouseenter',()=>{
   if(!allowMotion()||!matchMedia('(hover: hover)').matches)return;
   const st=previewData(poster);
   if(st.hold||st.failed)return;
   if(st.done){st.done=false;st.time=0;}
   preferredPreview=poster;
   syncPreviews();
  });

  cardNodes.set(d.id,card);
  ui.cards.append(card);
  if(io)io.observe(poster);else poster.classList.add('visible');
 });
 filter();
}

function filter(){
 const query=fold(ui.search.value);
 const activeFilter=studioFilters.find(f=>f.id===cat)||studioFilters[0];
 let count=0;
 shelf.forEach(d=>{
  const card=cardNodes.get(d.id);
  const match=(!onlyPicks||picks.has(d.id))&&activeFilter.match(d)&&query.split(/\s+/).every(word=>fold([d.name,d.industry,d.keywords||'',categories[d.cat]||'',d.hint].join(' ')).includes(word));
  card.hidden=!match;
  if(match)count++;
 });
 const showGrouped=cat==='all'&&!query&&!onlyPicks;
 if(sectionHead3d)sectionHead3d.hidden=!showGrouped;
 if(sectionHeadAll)sectionHeadAll.hidden=!showGrouped;

 ui.library.classList.add('curated');
 ui.count.textContent='Hiển thị '+count+' / '+shelf.length+' mẫu';
 $('#empty').hidden=!!count;
 $('#emptytext').textContent=onlyPicks?'Chạm vào trái tim trên thẻ mẫu để lưu vào danh sách xem lại.':'Thử một từ khóa khác hoặc chọn lại tất cả danh mục.';
 ui.favorites.innerHTML=icon('heart')+'Đã lưu ('+shelf.filter(d=>picks.has(d.id)).length+')';
 ui.favorites.setAttribute('aria-pressed',String(onlyPicks));
 $$('[data-save]').forEach(b=>{const yes=picks.has(b.dataset.save);b.setAttribute('aria-pressed',String(yes));b.setAttribute('aria-label',(yes?'Bỏ lưu ':'Lưu ')+models.find(d=>d.id===b.dataset.save).name)});
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(!onlyPicks&&cat===b.dataset.cat)));
 syncPreviews();
}

function setupDemo(frame,d){
 const find=s=>$(s,frame), all=s=>$$(s,frame), key=k=>find('[data-key="'+k+'"]'), put=(k,s)=>key(k).textContent=s;
 const panes=all('.pane'), switchArt=n=>panes.forEach((x,i)=>x.classList.toggle('on',n===i));
 const choices=all('[data-select]'), range=find('input[type="range"]');
 let option=d.initial||0,step=0,timer=0,left=20,index=0;
 const words=[['Wander','Đi dạo','We wander through the city.','Chúng mình đi dạo quanh thành phố.'],['Bloom','Nở hoa','The roses bloom in May.','Hoa hồng nở vào tháng Năm.'],['Breeze','Gió nhẹ','A cool breeze fills the room.','Một làn gió mát lùa vào phòng.'],['Glow','Tỏa sáng','The lanterns glow at dusk.','Đèn lồng tỏa sáng lúc chạng vạng.']];
 const flash=(flip)=>{const w=words[index];put('term',w[flip?1:0]);put('sample',w[flip?3:2]);put('index',(index+1)+' / '+words.length);put('flip',flip?'Mặt trước':'Lật thẻ');find('.flash').classList.toggle('flipped',flip)};
 const updateTimer=()=>{put('remaining',left);frame.style.setProperty('--angle',(left*18)+'deg');find('[data-act="timer"]').textContent=timer?'Tạm dừng':!left?'Tập lại':left===20?'Bắt đầu':'Tiếp tục';};
 const stop=()=>{clearInterval(timer);timer=0;};
 const stepRitual=()=>{const set=option?['Tẩy trang','Rửa mặt','Dưỡng ẩm']:['Làm sạch','Dưỡng ẩm','Chống nắng'];put('ritual',set[step]);put('step',(step+1)+' / 3');switchArt((step+(option?2:0))%3);frame.dataset.step=step};
 const controls=()=>{
  const val=range?Number(range.value):0;
  if(d.id==='ca-phe'){put('brew',['Nhẹ','Thanh','Vừa','Đậm','Rất đậm'][val-1]);put('recipe',(12+val*2)+' g hạt · 270 ml nước');frame.style.setProperty('--coffee',18+val*14+'%')}
  if(d.id==='apex'){put('speed',val);frame.style.setProperty('--speed',(2.8-2.6*val/160)+'s');frame.style.setProperty('--sweep',(val*1.75)+'deg');frame.classList.toggle('parked',val===0)}
  if(d.id==='gom'){put('amount',val+' triệu');put('balance',val*[6,12,24][option]+' triệu');chart(frame,val,option)}
 };
 function select(n){
  option=n;frame.dataset.choice=n;
  choices.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===n)));
  if(panes.length>1)switchArt(n);
  if(d.notes&&key('note'))put('note',d.notes[n]);
  if(d.id==='vay')put('place',d.options[n]);
  if(d.id==='mono')spectrum(frame,n);
  if(d.id==='forme')put('edition',d.options[n]);
  if(d.id==='gian'){put('spot',d.notes[n]);key('spot').hidden=true;find('.spot').setAttribute('aria-expanded','false')}
  if(d.id==='pace'){stop();left=20;updateTimer()}
  if(d.id==='lua'){step=0;stepRitual();key('skin').innerHTML=option?'Đêm thật<br>dịu êm.':'Một chút<br>ban mai.'}
  if(d.id==='bep'){put('dish',d.options[n]);put('cost',['185.000 đ','145.000 đ','95.000 đ'][n])}
  if(allowMotion()&&frame.animate){
   const type=find('.voyage h2,.menu-copy h2,.edition,.silk h2,.credit b');
   if(type)type.animate([{opacity:.15,transform:'translateY(.14em)'},{opacity:1,transform:'none'}],{duration:470,easing:'ease-out'});
  }controls();
 }
 frame.addEventListener('click',e=>{
  if(d.id==='forme'&&e.target.closest('.pane')){select(panes.indexOf(e.target.closest('.pane')));return}
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-select'))select(+b.dataset.select);
  switch(b.dataset.act){
   case 'spot':key('spot').hidden=!key('spot').hidden;b.setAttribute('aria-expanded',String(!key('spot').hidden));break;
   case 'card':put('greeting',find('input').value.trim()||'Chúc bạn một ngày đầy nắng!');find('.greeting').hidden=false;find('.greeting').focus();break;
   case 'close-card':find('.greeting').hidden=true;find('[data-act="card"]').focus();break;
   case 'timer':if(timer)stop();else{if(!left)left=20;timer=setInterval(()=>{left--;if(left<1)stop();updateTimer()},1000)}updateTimer();break;
   case 'reset':stop();left=20;updateTimer();break;
   case 'ritual':step=(step+1)%3;stepRitual();break;
   case 'word':index=(index+1)%words.length;flash(false);break;
   case 'flip':flash(!find('.flash').classList.contains('flipped'));break;
  }
 });
 if(range)range.addEventListener('input',controls);
 select(option);
 return ()=>stop();
}

function route(){
 removeHandlers();removeHandlers=()=>{};
 const d=sequences.find(d=>location.hash.split('?')[0]==='#mau/'+d.id);
 if(!d){
  if(!active)return;
  ui.view.replaceChildren();ui.view.hidden=true;ui.library.hidden=false;active=null;
  document.title='Motion Web · Lynx AI';applyMotion();scrollTo(0,oldY);
  const target=$('.card[data-id="'+focusId+'"] .poster-target');
  (target&&!target.closest('.card').hidden?target:ui.favorites).focus({preventScroll:true});
  openedFromLibrary=false;return;
 }
 if(!active){oldY=scrollY;focusId=d.id}
 active=d;
 ui.library.hidden=true;ui.view.hidden=false;
 const nextIndex=shelfOrder.indexOf(d.id),next=nextIndex>=0&&shelf.length>1?shelf[(nextIndex+1)%shelf.length]:null;
 const nextHref=next?.path||'';
 document.title=d.name+' · Motion Web · Lynx AI';
 ui.view.innerHTML='<div class="demo-bar"><div class="demo-nav"><button class="back" data-return>'+icon('close')+'Thư viện</button><span class="demo-name"><b>'+d.name+'</b> '+d.industry+'</span></div><div class="demo-actions"><button data-motion class="motion"></button>'+star(d)+(nextHref?'<a class="next shelf-next" href="'+nextHref+'">Mẫu tiếp</a>':'')+'</div></div><main><div class="presentation"></div><div class="demo-tail"><div><h2>'+d.name+' · '+d.industry+'</h2><p>'+d.hint+'</p><small>Trải nghiệm minh họa. Không có giao dịch thật.</small></div>'+(nextHref?'<a class="shelf-next" href="'+nextHref+'">Xem '+next.name+'</a>':'')+'</div></main>';
 const frame=stage(d,false);$('.presentation',ui.view).append(frame);
 const stopDemo=setupDemo(frame,d);
 const mountScene=window.LynxSceneModules?.[d.id];
 let stopScene=()=>{};
 if(typeof mountScene==='function'){
  try{const dispose=mountScene(frame,d,ui.view,allowMotion);if(typeof dispose==='function')stopScene=dispose;}
  catch(error){console.warn('Unable to open optional motion scene: '+d.id,error);}
 }
 const stopStory=typeof setupStory==='function'?setupStory(d,ui.view):()=>{};
 const stopOutfit=typeof openOutfitLab==='function'?openOutfitLab(d,ui.view):null;
 const stopGym=typeof openGymTour==='function'?openGymTour(d,ui.view):()=>{};
 const stopGian=typeof openGianCamera==='function'?openGianCamera(d,ui.view):()=>{};
 const stopDetails=stopOutfit||(typeof setupDetails==='function'?setupDetails(d,ui.view):()=>{});
 removeHandlers=()=>{stopDemo();stopStory();stopDetails();stopGym();stopGian();try{stopScene()}catch(error){console.warn('Unable to close optional motion scene: '+d.id,error);}};
 const signature=signatures[d.id], target=signature&&$(signature[1],ui.view);
 if(target){
  const jump=()=>{target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});};
  const shot=document.createElement('div');shot.className='mobile-signature';
  const button=document.createElement('button');button.type='button';button.textContent=signature[0];button.onclick=jump;
  shot.append(button);$('.demo-bar',ui.view).after(shot);
  if(new URLSearchParams(location.hash.split('?')[1]||'').get('thu')==='1')requestAnimationFrame(()=>requestAnimationFrame(()=>{if(target.isConnected)jump();}));
 }
 applyMotion();scrollTo(0,0);
 if(!new URLSearchParams(location.hash.split('?')[1]||'').has('thu'))$('.back').focus({preventScroll:true});
}

function back(){
 if(openedFromLibrary)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);route()}
}

document.addEventListener('click',e=>{
 const t=e.target.closest('a,button');if(!t)return;
 if(t.matches('[data-stage-id]')){setHeroStage(t.dataset.stageId);return;}
 if(t.matches('[data-motion]')&&!media.matches){paused=!paused;applyMotion()}
 if(t.hasAttribute('data-play-teaser')&&allowMotion()){
  const p=$('.poster',t.closest('.card')),v=$('video',p),state=previewData(p);
  preferredPreview=p;
  if(state.wants){state.hold=true;}
  else{
   if(state.done){state.time=0;if(v.readyState>=1)v.currentTime=0;}
   state.hold=false;state.done=false;state.failed=false;
   if(visibleFraction(p)<.04)p.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  syncPreviews();
 }
 if(t.matches('[data-cat]')){onlyPicks=false;cat=t.dataset.cat;filter();t.scrollIntoView({block:'nearest',inline:'nearest'})}
 if(t===ui.favorites){onlyPicks=!onlyPicks;filter()}
 if(t.matches('[data-save]')){
  const id=t.dataset.save;if(picks.has(id))picks.delete(id);else picks.add(id);
  try{localStorage.setItem('lynx-motion-picks-v1',JSON.stringify([...picks]))}catch{}
  filter();
 }
 if(t.id==='reset'){cat='all';ui.search.value='';onlyPicks=false;filter();ui.search.focus()}
 if(t.matches('.burger'))t.setAttribute('aria-expanded',String($('#menu').classList.toggle('open')));
 else{$('#menu').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')}
 if(t.matches('a[data-demo]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();openedFromLibrary=true;history.pushState(null,'',t.hash);route()}
 if(t.hasAttribute('data-return'))back();
});

ui.search.addEventListener('input',filter);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(active){const note=$('.greeting:not([hidden])');if(note)note.click();else back()}
  else{$('#menu').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')}
 }
});
document.addEventListener('visibilitychange',()=>{syncHeroStageVideo();syncPreviews();});
window.addEventListener('pageshow',()=>{syncHeroStageVideo();syncPreviews();});
window.addEventListener('scroll',queuePreviews,{passive:true});
window.addEventListener('resize',queuePreviews,{passive:true});
window.addEventListener('hashchange',route);
window.addEventListener('popstate',()=>{if(!location.hash.startsWith('#mau/')&&active)route()});
media.addEventListener?.('change',applyMotion);
if('scrollRestoration' in history)history.scrollRestoration='manual';

gallery();applyMotion();route();

if(allowMotion()){
 const startAnim=()=>document.documentElement.classList.add('anim-ready');
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(startAnim);
 setTimeout(startAnim,350);
}

document.addEventListener('DOMContentLoaded',()=>{
 const download=$('#mx-dialog .mx-download');
 if(download)download.textContent='Tải gói mẫu đầy đủ (.zip)';
},{once:true});
