'use strict';
const $=(selector,parent=document)=>parent.querySelector(selector);
const $$=(selector,parent=document)=>[...parent.querySelectorAll(selector)];
const ui={library:$('#library'),view:$('#view'),cards:$('#cards'),filters:$('#filters'),search:$('#search'),favorites:$('#favorites'),count:$('#count')};
const glyphs={open:'<path d="M5 15 15 5M7 5h8v8"/>',play:'<path d="M6 3v18l14-9Z" fill="currentColor" stroke="none"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',heart:'<path d="M12 21 4 13C-2 7 6-1 12 6 18-1 26 7 20 13Z"/>',close:'<path d="M5 5 19 19M19 5 5 19"/>'};
const signatures={forme:['Thử bộ phối','.outfit-lab'],bep:['Chọn món','.deep-bep'],gian:['Mở mặt bằng','.deep-gian'],vay:['Xem lịch trình','.story-offers'],'lua-bac':['Thử nhẫn','#nhan']};
const icon=k=>'<svg '+(k==='heart'?'class="fav-icon" ':'')+'aria-hidden="true" viewBox="0 0 24 24">'+glyphs[k]+'</svg>';
let picks=new Set();
try{ picks=new Set(JSON.parse(localStorage.getItem('lynx-motion-picks-v1')||'[]').filter(k=>models.some(d=>d.id===k))); }catch{}
const media=matchMedia('(prefers-reduced-motion: reduce)');
let curationMounted=false;
let manualPreview=null,archiveRequest=0,previewAttempt=0;
const archivePreviewIds=new Set(['ram','chao','bobong','mono','ca-phe','apex','tulip','pace','lua','gom','cau','afterlight','stillwild','afterhours','relay']);
const archiveSelected=new Set(),archiveStopped=new WeakSet(),archiveFailed=new WeakSet();
const compactPreview=matchMedia('(max-width: 760px), (pointer: coarse)');
let paused=false, cat='all',collection='featured',onlyPicks=false,removeHandlers=()=>{},active=null,oldY=0,focusId='',openedFromLibrary=false;
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
const star=d=>'<button class="star" data-save="'+d.id+'" aria-label="Lưu '+d.name+'" aria-pressed="'+picks.has(d.id)+'">'+icon('heart')+'</button>';
const group=(d,i)=>d.options.map((v,n)=>'<button data-select="'+n+'" aria-pressed="'+(n===i)+'">'+v+'</button>').join('');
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
function applyMotion(){
 const allow=allowMotion();
 document.documentElement.classList.toggle('paused',!allow);
 $$('[data-motion]').forEach(b=>{
  const label=media.matches?'Đang giảm chuyển động':allow?'Dừng chuyển động':'Bật chuyển động';
  b.innerHTML=icon(allow?'pause':'play')+'<span>'+label+'</span>';b.setAttribute('aria-label',label);b.disabled=media.matches;b.title=media.matches?'Đã tôn trọng cài đặt giảm chuyển động của thiết bị':label;
 });
 syncPreviews();
}
function updateArchiveSelection(){
 const candidates=$$('.card[data-archive-preview] .poster'), previous=new Set(archiveSelected);
 archiveSelected.clear();
 if(!allowMotion()||ui.library.hidden||document.hidden)return;
 const automatic=collection==='explore'&&!onlyPicks&&cat==='all'&&!ui.search.value.trim();
 if(!automatic&&!manualPreview)return;
 const height=document.documentElement.clientHeight,width=document.documentElement.clientWidth;
 const slots=compactPreview.matches?1:3;
 const ranks=[];
 for(const p of candidates){
  const card=p.closest('.card');
  if(card.hidden||archiveStopped.has(p)||archiveFailed.has(p))continue;
  const manual=manualPreview===p;
  if(!manual&&!automatic)continue;
  const r=p.getBoundingClientRect();
  if(!r.height||!r.width)continue;
  const visibleWidth=Math.max(0,Math.min(width,r.right)-Math.max(0,r.left));
  const visibleHeight=Math.max(0,Math.min(height,r.bottom)-Math.max(0,r.top));
  const fraction=visibleWidth*visibleHeight/(r.width*r.height);
  if(fraction<(manual ? .03 : previous.has(p) ? .13 : .24))continue;
  const distance=Math.abs((r.top+r.bottom)/2-height*.49)/height;
  ranks.push([p,(manual?10:0)+fraction+(previous.has(p)?.13:0)-.16*distance]);
 }
 ranks.sort((a,b)=>b[1]-a[1]).slice(0,slots).forEach(([p])=>archiveSelected.add(p));
}
function paintArchivePreviews(){
 // Stop departing videos before assigning any replacement sources.
 for(const p of $$('.card[data-archive-preview] .poster'))if(!archiveSelected.has(p))refreshPoster(p);
 for(const p of archiveSelected)refreshPoster(p);
}
function syncPreviews(){
 if(archiveRequest){cancelAnimationFrame(archiveRequest);archiveRequest=0;}
 updateArchiveSelection();
 $$('.card:not([data-archive-preview]) .poster').forEach(refreshPoster);
 paintArchivePreviews();
}
function queueArchive(){
 if(!archiveRequest&&(collection==='explore'||archiveSelected.size||manualPreview?.closest('.card').hasAttribute('data-archive-preview'))){
  archiveRequest=requestAnimationFrame(()=>{archiveRequest=0;updateArchiveSelection();paintArchivePreviews();});
 }
}
function showCardPlayer(p,wantsPlay){
 const card=p.closest('.card'),m=$('[data-play-teaser]',card),v=$('video',p);
 if(!m)return;
 const active=wantsPlay&&p.classList.contains('playing')&&!v.paused&&v.readyState>=2;
 const pending=wantsPlay&&!active;
 const label=active?'Dừng video':pending?'Đang tải':'Phát video';
 const name=card.querySelector('.card-info h2').innerText;
 if(m.textContent!==label)m.textContent=label;
 m.setAttribute('aria-pressed',String(active));
 m.setAttribute('aria-busy',String(pending));
 m.setAttribute('aria-label',(pending?'Dừng tải video':label)+' '+name);
 m.disabled=!allowMotion();
}
function refreshPoster(p){
 const v=$('video',p),card=p.closest('.card');
 const archive=card.hasAttribute('data-archive-preview');
 const canShow=(archive?archiveSelected.has(p):p.classList.contains('visible'))&&allowMotion()&&!ui.library.hidden&&!card.hidden&&!document.hidden;
 if(manualPreview===p&&!canShow)manualPreview=null;
 const automatic=cat==='all'&&!ui.search.value.trim()&&!onlyPicks&&((collection==='featured'&&card.dataset.featured==='true')||(collection==='new'&&card.dataset.lead==='true'));
 const play=archive?canShow:canShow&&(automatic||manualPreview===p);
 const fallback=$('[data-retry]',card);
 showCardPlayer(p,play);
 p.classList.toggle('moving',play);
 if(!play){
  delete p.dataset.attempt;
  if(v.getAttribute('src')){
   v.pause();
   if(archive){v.removeAttribute('src');v.load();}
  }
  p.classList.remove('playing');
  if(fallback)fallback.hidden=true;
  return;
 }
 v.muted=true;v.defaultMuted=true;v.playsInline=true;
 if(!v.hasAttribute('src'))v.src=v.dataset.src;
 if(v.paused&&!p.dataset.attempt){
  const attempt=String(++previewAttempt);
  p.dataset.attempt=attempt;
  v.play().catch(err=>{
   if(p.dataset.attempt!==attempt||err.name==='AbortError')return;
   if(archive&&err.name==='NotAllowedError'){archiveFailed.add(p);queueArchive();}
   else if(p.classList.contains('moving')&&fallback)fallback.hidden=false;
   else if(manualPreview===p){manualPreview=null;p.classList.remove('moving');showCardPlayer(p,false);}
  }).finally(()=>{if(p.dataset.attempt===attempt)delete p.dataset.attempt});
 }else if(!v.paused&&v.readyState>=2){
  p.classList.add('playing');if(fallback)fallback.hidden=true;showCardPlayer(p,true);
 }
}
const io='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(e=>{
 e.target.classList.toggle('visible',e.isIntersecting);
 if(e.target.closest('.card').hasAttribute('data-archive-preview'))queueArchive();else refreshPoster(e.target);
}),{threshold:0}):null;
const approvedCameraTeasers=Object.freeze({"mono":{"poster":"pilot-media/mono-cam/poster.webp?v=mg-camera-1","clip":"pilot-media/mono-cam/clip.mp4?v=mg-camera-1"},"gom":{"poster":"pilot-media/gom-cam/poster.webp?v=mg-camera-1","clip":"pilot-media/gom-cam/clip.mp4?v=mg-camera-1"},"tulip":{"clip":"assets/clip-tulip.mp4?v=stage-depth-5"},"forme":{"clip":"assets/clip-forme.mp4?v=forme-physical-2"},"stillwild":{"poster":"assets/stillwild-cinematic-poster.webp?v=card-playback-1","clip":"assets/stillwild.mp4?v=physical-1"},"afterlight":{"poster":"assets/afterlight-cinematic-poster.webp?v=card-playback-1","clip":"assets/afterlight.mp4?v=physical-1"},"afterhours":{"poster":"assets/afterhours.webp?v=stage-depth-5","clip":"assets/afterhours.mp4?v=stage-depth-5"},"ca-phe":{"clip":"assets/tach-native-card.mp4?v=card-native-1","poster":"assets/tach-native-card.webp?v=card-native-1"},"apex":{"clip":"assets/apex-native-card.mp4?v=card-native-1","poster":"assets/apex-native-card.webp?v=card-native-1"}});
function gallery(){
 ui.filters.innerHTML=Object.entries(categories).map(([id,val])=>'<button data-cat="'+id+'" aria-pressed="'+(id==='all')+'">'+val+'</button>').join('');
 models.forEach(d=>{
  const card=document.createElement('article');card.className='card';card.dataset.id=d.id;card.dataset.featured=String(featured.includes(d.id));
  if(d.batch){card.dataset.batch='yes';card.dataset.lead=String(Boolean(d.lead));}
  const url=d.path|| (d.character?'characters/'+d.id+'/index.html':d.archive?'./'+d.id+'/index.html':'#mau/'+d.id);
  const attrs='href="'+url+'" '+(d.archive&&!d.path?'target="_blank" rel="noopener"':(d.character||d.path)?'':'data-demo="'+d.id+'"');
  const archiveCard=archivePreviewIds.has(d.id)&&!d.batch, controls=archiveCard||!!(d.batch&&!d.lead);
  if(archiveCard)card.dataset.archivePreview='yes';
  card.classList.toggle('has-teaser-control',controls);
  const hover=controls?'':'<span class="hover-open">'+icon('play')+'Mở demo</span>';
  card.innerHTML='<div class="poster"><a class="poster-target" '+attrs+' aria-label="Mở demo '+d.name+(d.archive&&!d.path?' (tab mới)':'')+'">'+hover+'</a></div><div class="card-info"><div><h2><a '+attrs+'>'+d.name+'</a></h2><small>'+d.industry+'</small></div><div class="card-tools"><a class="detail" '+attrs+' aria-label="Xem '+d.name+(d.archive&&!d.path?' (tab mới)':'')+'">'+icon(controls?'open':'play')+'Mở demo</a>'+star(d)+'</div></div>';
  const poster=$('.poster',card),tools=$('.card-tools',card);
  const playback=document.createElement('button');
  playback.type='button';playback.className='card-play';
  if(controls){playback.setAttribute('data-play-teaser','');playback.setAttribute('aria-pressed','false');playback.textContent='Phát video';}
  else{playback.setAttribute('data-retry','');playback.setAttribute('aria-label','Thử phát lại video '+d.name);playback.textContent='Thử phát lại';playback.hidden=true;}
  tools.prepend(playback);
  if(d.batch){
   const detail=$('.detail',card);
   detail.textContent=d.cta;detail.setAttribute('aria-label',d.cta+' · '+d.name);
   const row=document.createElement('p');row.className='batch-card-summary';row.textContent=d.hint;$('.card-info',card).after(row);
  }
  const signature=signatures[d.id];
  if(signature&&featured.includes(d.id)){
   const detail=$('.detail',card);detail.innerHTML=icon('play')+signature[0];
   detail.setAttribute('aria-label',signature[0]+' · '+d.name);
   detail.href=url+(d.path?signature[1]:'?thu=1');
  }
  const promo=featured.includes(d.id)?'feature-'+d.id:d.id==='pace'?'pace-tour':d.id==='forme'?'forme-lookbook':null;
  const journeyRev=d.id==='gian'?'?v=walkthrough1':'';
  const upgradedMedia=approvedCameraTeasers[d.id];
  if(d.batch||upgradedMedia?.poster){
   const still=document.createElement('img');still.className='still';still.alt='';still.decoding='async';still.loading='lazy';still.width=896;still.height=504;still.src=upgradedMedia?.poster||d.poster;poster.prepend(still);
  }else if(d.archive||d.character||d.path||promo){
   poster.insertAdjacentHTML('afterbegin','<img class="still" '+(featured.includes(d.id)?'':'loading="lazy" ')+'decoding="async" width="896" height="504" alt="" src="assets/'+(promo||d.id)+(d.archive&&!d.path?'-poster':'')+'.webp'+journeyRev+'">');
  } else poster.prepend(stage(d,true));
  poster.insertAdjacentHTML('beforeend','<video class="preview-video" muted playsinline loop aria-hidden="true" preload="none" tabindex="-1" data-src="assets/'+((d.archive||d.character||d.path)?d.id:'clip-'+d.id)+'.mp4'+journeyRev+'"></video>');
  const clip=$('video',poster);if(d.batch)clip.dataset.src=d.preview;else if(upgradedMedia?.clip)clip.dataset.src=upgradedMedia.clip;
  clip.addEventListener('playing',()=>{
   if(!poster.classList.contains('moving')){clip.pause();return}
   poster.classList.add('playing');if(!controls)playback.hidden=true;showCardPlayer(poster,true);
  });
  clip.addEventListener('pause',()=>{poster.classList.remove('playing');showCardPlayer(poster,poster.classList.contains('moving'));});
  clip.addEventListener('error',()=>{
   poster.classList.remove('playing');
   if(card.hasAttribute('data-archive-preview')&&clip.getAttribute('src')){archiveFailed.add(poster);archiveSelected.delete(poster);queueArchive();}
   else if(!controls&&poster.classList.contains('moving'))playback.hidden=false;
   else if(manualPreview===poster){manualPreview=null;poster.classList.remove('moving');showCardPlayer(poster,false);}
  });
  ui.cards.append(card);
  if(io)io.observe(poster);else poster.classList.add('visible');
 });
 $('#batch-size').textContent=newCollection.length;
 $('[data-collection=new]').hidden=!newCollection.length;
 filter();
}
function mountUtilities(){
 const intro=$('#gallery .intro'),dock=$('.collection-utilities'),actions=$('#gallery .actions');
 if(!intro||!dock||!actions)return;
 const dest=ui.library.matches('.curated,.new-batch')&&matchMedia('(max-width: 690px)').matches?dock:intro;
 if(actions.parentNode!==dest)dest.append(actions);
}
function filter(){
 const query=fold(ui.search.value);
 let count=0,newCount=0;
 models.forEach((d,n)=>{
  const focused=onlyPicks||!!query||cat!=='all';
  const inCollection=onlyPicks?true:collection==='new'?Boolean(d.batch):focused?true:collection==='featured'?featured.includes(d.id):!featured.includes(d.id)&&!d.batch;
  const match=inCollection&&(!onlyPicks||picks.has(d.id))&&(cat==='all'||(cat==='character'&&d.character)||d.cat===cat)&&query.split(/\s+/).every(word=>fold([d.name,d.industry,d.keywords||'',categories[d.cat],d.hint].join(' ')).includes(word));
  ui.cards.children[n].hidden=!match;
  if(match){count++;if(!d.archive)newCount++}
 });
 ui.count.textContent=count+' mẫu';
 const curated=collection==='featured'&&!onlyPicks&&!query&&cat==='all';
 ui.library.classList.toggle('curated',curated);
 const batch=collection==='new'&&!onlyPicks;const cleanBatch=batch&&!query&&cat==='all';
 ui.library.classList.toggle('new-batch',batch);ui.library.classList.toggle('plain-batch',cleanBatch);
 $('#bo-suu-tap-moi').hidden=!cleanBatch;
 if(curationMounted)mountUtilities();
 const browsingArchive=collection==='explore'&&!onlyPicks&&!query&&cat==='all';
 $('#legend').textContent=curated?'Video xem nhanh · Không tiếng':cleanBatch?'Video nổi bật chạy không tiếng':browsingArchive?'Video trong tầm nhìn · Không tiếng':'Ảnh xem trước · Mở mẫu để thử';
 $('#collection-more').hidden=!curated;
 $$('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.collection===collection&&!onlyPicks&&!query&&cat==='all')));
 $('#empty').hidden=!!count;
 $('#emptytext').textContent=onlyPicks&&!picks.size?'Chạm vào trái tim để chọn mẫu cho buổi giới thiệu.':'Thử một từ khóa khác hoặc bỏ bộ lọc.';
 ui.favorites.innerHTML=icon('heart')+'Đã lưu ('+picks.size+')';ui.favorites.setAttribute('aria-pressed',onlyPicks);
 $$('[data-save]').forEach(b=>{const yes=picks.has(b.dataset.save);b.setAttribute('aria-pressed',String(yes));b.setAttribute('aria-label',(yes?'Bỏ lưu ':'Lưu ')+models.find(d=>d.id===b.dataset.save).name)});
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(cat===b.dataset.cat)));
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
 if(location.hash==='#bo-suu-tap-moi'&&newCollection.length&&collection!=='new'){collection='new';cat='all';ui.search.value='';onlyPicks=false;filter();}
 if(location.hash==='#kham-pha-them'&&collection!=='explore'){collection='explore';cat='all';ui.search.value='';onlyPicks=false;filter();}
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
 const next=sequences[(sequences.indexOf(d)+1)%sequences.length];
 document.title=d.name+' · Motion Web · Lynx AI';
 ui.view.innerHTML='<div class="demo-bar"><div class="demo-nav"><button class="back" data-return>'+icon('close')+'Thư viện</button><span class="demo-name"><b>'+d.name+'</b> '+d.industry+'</span></div><div class="demo-actions"><button data-motion class="motion"></button>'+star(d)+'<button class="next" data-next="'+next.id+'">Mẫu tiếp</button></div></div><main><div class="presentation"></div><div class="demo-tail"><div><h2>'+d.name+' · '+d.industry+'</h2><p>'+d.hint+'</p><small>Trải nghiệm minh họa. Không có giao dịch thật.</small></div><button data-next="'+next.id+'">Xem '+next.name+'</button></div></main>';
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
 let shot;
 if(target){
  const jump=()=>{target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});};
  shot=document.createElement('div');shot.className='mobile-signature';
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
 if(t.matches('[data-motion]')&&!media.matches){paused=!paused;applyMotion()}
 if(t.hasAttribute('data-play-teaser')&&allowMotion()){
  const poster=$('.poster',t.closest('.card'));
  if(poster.closest('.card').hasAttribute('data-archive-preview')){
   if(archiveSelected.has(poster)){archiveStopped.add(poster);if(manualPreview===poster)manualPreview=null;}
   else{archiveStopped.delete(poster);archiveFailed.delete(poster);manualPreview=poster;}
  }else manualPreview=manualPreview===poster?null:poster;
  if(manualPreview===poster){
   const rect=poster.getBoundingClientRect(),h=document.documentElement.clientHeight;
   if(Math.min(h,rect.bottom)-Math.max(0,rect.top)<rect.height*.08){
    poster.scrollIntoView({block:'nearest',behavior:'instant'});
    poster.classList.toggle('visible',poster.getBoundingClientRect().bottom>0&&poster.getBoundingClientRect().top<h);
   }
   const video=$('video',poster);if(video.error&&video.hasAttribute('src'))video.load();
  }
  syncPreviews();
 }
 if(t.hasAttribute('data-retry')){
  const p=$('.poster',t.closest('.card')),video=$('video',p);
  if(allowMotion()&&p.classList.contains('moving')){
   video.muted=true;video.defaultMuted=true;
   if(video.error)video.load();
   video.play().catch(()=>{});
  }
 }
 if(t.matches('[data-cat]')){cat=t.dataset.cat;filter();t.scrollIntoView({block:'nearest',inline:'nearest'})}
 if(t===ui.favorites){onlyPicks=!onlyPicks;filter()}
 if(t.dataset.collection||t.id==='collection-more'){
  collection=t.dataset.collection||'explore';cat='all';ui.search.value='';onlyPicks=false;manualPreview=null;
  if(collection==='new')history.replaceState(null,'','#bo-suu-tap-moi');
  else if(collection==='explore')history.replaceState(null,'','#kham-pha-them');
  else if(location.hash==='#bo-suu-tap-moi'||location.hash==='#kham-pha-them')history.replaceState(null,'',location.pathname+location.search+'#gallery');
  filter();
  if(t.id==='collection-more'){
   const tab=$('[data-collection="explore"]');tab.focus();tab.scrollIntoView({block:'center',behavior:allowMotion()?'smooth':'instant'});
  }
 }
 if(t.matches('[data-save]')){
  const id=t.dataset.save;if(picks.has(id))picks.delete(id);else picks.add(id);
  try{localStorage.setItem('lynx-motion-picks-v1',JSON.stringify([...picks]))}catch{}
  filter();
 }
 if(t.id==='reset'){collection=location.hash==='#bo-suu-tap-moi'?'new':location.hash==='#kham-pha-them'?'explore':'featured';cat='all';onlyPicks=false;ui.search.value='';filter();ui.search.focus()}
 if(t.matches('.burger'))t.setAttribute('aria-expanded',String($('#menu').classList.toggle('open')));
 else{$('#menu').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')}
 if(t.matches('a[data-demo]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();openedFromLibrary=true;history.pushState(null,'',t.hash);route()}
 if(t.hasAttribute('data-return'))back();
 if(t.dataset.next){history.replaceState(null,'','#mau/'+t.dataset.next);route()}
});
ui.search.addEventListener('input',filter);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(active){const note=$('.greeting:not([hidden])');if(note)note.click();else back()}else{$('#menu').classList.remove('open');$('.burger').setAttribute('aria-expanded','false')}}});
document.addEventListener('visibilitychange',syncPreviews);
window.addEventListener('pageshow',syncPreviews);
window.addEventListener('scroll',queueArchive,{passive:true});
window.addEventListener('resize',queueArchive,{passive:true});
compactPreview.addEventListener?.('change',queueArchive);
window.addEventListener('hashchange',route);
window.addEventListener('popstate',()=>{if(!location.hash.startsWith('#mau/')&&active)route()});
media.addEventListener?.('change',applyMotion);
if('scrollRestoration' in history)history.scrollRestoration='manual';
gallery();applyMotion();route();
document.addEventListener('DOMContentLoaded',()=>{curationMounted=true;mountUtilities();},{once:true});
matchMedia('(max-width: 690px)').addEventListener?.('change',()=>{if(curationMounted)mountUtilities();});
