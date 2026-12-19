(()=>{
'use strict';
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const icon = id => '<svg class="ico" aria-hidden="true"><use href="#' + id + '"></use></svg>';
const reduce = window.matchMedia('(prefers-reduced-motion:reduce)');
const pad = n => String(n).padStart(2, '0');
const clock = t => Math.floor(t / 60) + ':' + pad(Math.floor(t % 60));
const isMitV3 = id => id.startsWith('v3-');
const clipURL = id => '../anh/' + (isMitV3(id) ? id : 'b-bs-v-' + id) + '.mp4';
const poster = id => '../anh/' + (isMitV3(id) ? id + '-poster.jpg' : 'b-bs-p-' + id + '.webp');
const clips = [
  ["v3-ban-tin-nhanh","Bản tin nhanh",18,"motion","Ví dụ giải thích khái niệm thuế GTGT qua từng cảnh. Không dùng clip minh họa này để xác định số thuế phải nộp."],
  ["v3-so-sanh-nhanh","So sánh nhanh",18,"motion","So sánh bảng, checklist và video cho ba việc soát sổ; chọn cách làm theo mục tiêu."],
  ["v3-ho-so-ca-thuc-te","Hồ sơ ca thực tế",18,"motion","Hồ sơ mô phỏng: lần theo chênh lệch giữa sổ và sao kê, tìm giao dịch ghi trùng và đối chiếu lại sau điều chỉnh."],
  ["v3-cat-shorts-man-hinh","Cắt shorts màn hình",18,"motion","Dựng clip dọc từ vùng thao tác trên màn hình: chọn hàng tiêu đề, bật bộ lọc và lọc theo ngày. Ví dụ dùng bảng minh họa."],
  ['talking-head','Nói trước ống kính',18,'auto','Cắt đoạn nói vấp, bỏ phần lặp và chèn cảnh minh họa. Phụ đề nằm dưới cằm.\nTư liệu: Typotheque / Shiva Nallaperumal (CC BY 3.0).'],
  ['daily-vlog','Vlog buổi sáng',14,'auto','Ba kiểu phụ đề xen kẽ, giữ lại âm thanh xung quanh và thêm hiệu ứng theo từng cảnh.'],
  ['beauty-spa','Làm đẹp: trước và sau',15,'auto','Phóng to từng vùng môi, mày, mắt và da để đối chiếu hai ảnh.\nTư liệu: Min Garden (CC BY 3.0).'],
  ['check-var','Check Var: bóc phốt số thật',16,'motion','Đối chiếu tuyên bố quảng cáo với số đo thực tế, đóng dấu kết luận rõ nét.'],
  ['product-review','Review đồ vật & thông số',16,'motion','Ảnh sản phẩm thật, thẻ thông số mockup nổi và bảng chấm điểm 4 tiêu chí.\nTư liệu: Escapement Time Pilot Flieger Chronograph (CC0).'],
  ['versus-ab','So sánh A vs B',16,'motion','Kèo đối đầu 2 cột trực diện, chấm 3 vòng tự động bật dấu bên thắng.'],
  ['top-ranking','Top 3 xếp hạng',16,'motion','Đếm ngược 3 -> 2 -> 1 trồi thẻ theo nhịp, chốt huy hiệu Quán quân.'],
  ['myth-fact','Lật tẩy lầm tưởng',16,'motion','Gạch bỏ tin đồn phổ biến và bật bảng số liệu chứng minh sự thật.'],
  ['podcast-clip','Cắt clip Podcast 9:16',16,'auto','Khung dọc tràn viền, tiêu đề nằm trên trán kèm sóng âm và phụ đề chạy chữ.\nTư liệu: Typotheque / Shiva Nallaperumal (CC BY 3.0).','60 fps'],
  ['exp','Kể một quy trình',16,'motion','Hình minh họa và đồng hồ chuyển động theo lời giải thích.'],
  ['sheet','Đọc nhanh bảng tính',15,'motion','Làm nổi bật ô cần xem và cuộn số đến kết quả đối chiếu.'],
  ['alert','Cảnh báo pháp lý',15,'motion','Thẻ cảnh báo bật lên theo nhịp. Tình huống trong video chỉ dùng minh họa cách dựng.'],
  ['app','Giới thiệu ứng dụng',20,'motion','Cận cảnh thao tác trên màn hình kết hợp tiếng động, không dùng giọng đọc.'],
  ['car','Carousel 5 trang',18,'slide','Bộ 5 hình tỉ lệ 4:5 kèm video. Mở từng ảnh bên dưới để xem cỡ lớn.'],
  ['hero','Giới thiệu Studio Kit',46,'motion','Video giới thiệu bộ công cụ. Bản xem này chỉ để trình chiếu, không kèm trong gói tải.'],
  ['tin','Bản tin: sửa riêng một món',28,'channel','Clip đã đăng trên kênh Lynx AI về cách sửa một chi tiết trong ảnh. Không có trong gói tải.'],
  ['pdf','Quét PDF không dính logo',25,'channel','Cách dùng OpenScan để quét tài liệu trên Android. Đây là clip trên kênh Lynx AI, không có trong gói tải.']
].map(([id,title,length,category,info,rate])=>({id,title,length,category,info,
  label:isMitV3(id)?'MIT V3':category==='channel'?'Kênh Lynx AI':'Creator Pro',
  rate:rate??(category==='auto'?'30 fps':category==='channel'?'':'60 fps')}));
const lookup=id=>clips.find(c=>c.id===id);
const menu=$('.mobile'), nav=$('#links');
function navigation(open) {
  nav.classList.toggle('open',open); menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Đóng danh mục':'Mở danh mục');
  menu.innerHTML=icon(open?'close':'menu');
}
menu.onclick=()=>navigation(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.composedPath().includes(menu))navigation(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){navigation(false);menu.focus()}});
// A steady preview: only the selected portrait video can play.
const dlg=$('#cinema'), cinema=$('#cin-video');
const feature=$('#featured-video'), opts=$('.studio-options'), controls=$('.media-controls'), scrub=$('.feature-slider');
const play=v=>v.play().catch(()=>{});
let selected='pdf', wantsAudio=false, returnFromDialog=null;
const cover=$('.ed-cover-play');
const featureIds=['pdf','exp','sheet'];
const titles={'pdf':'Quét PDF','exp':'Quy trình','sheet':'Bảng tính'};
function buttonState(button,id,label){
  button.innerHTML=icon(id);
  button.setAttribute('aria-label',label);
}
function refreshControls(){
  buttonState($('.feature-play'),feature.paused?'play':'pause',feature.paused?'Phát video':'Tạm dừng video');
  buttonState($('.feature-audio'),feature.muted?'mute':'sound',feature.muted?'Bật tiếng video':'Tắt tiếng video');
  $('.feature-time').textContent=clock(feature.currentTime||0);
  const duration=Number.isFinite(feature.duration)?feature.duration:0;
  scrub.value=duration?feature.currentTime/duration*100:0;
  scrub.setAttribute('aria-valuetext',clock(feature.currentTime||0)+(duration?' / '+clock(Math.round(duration)):''));
  cover.hidden=!feature.paused;
}
function stopFeatured(){
  feature.pause();feature.muted=true;wantsAudio=false;
}
function selectFeature(id){
  if(id===selected)return;
  const clip=lookup(id);selected=id;
  stopFeatured();
  feature.poster=poster(id);feature.src=clipURL(id);
  feature.setAttribute('aria-label','Video mẫu: '+clip.title);
  $('[data-feature-title]').textContent=clip.title;
  $('[data-feature-note]').textContent=clip.label+' · '+clock(clip.length);
  for(const b of opts.children)b.setAttribute('aria-pressed',String(b.dataset.feature===id));
  heroPaused=false;refreshControls();play(feature);
}
for(const id of featureIds){
  const c=lookup(id), b=document.createElement('button');
  b.type='button';b.className='ed-picker-btn';b.dataset.feature=id;
  b.textContent=titles[id];
  b.setAttribute('aria-label','Chọn mẫu '+c.title);
  b.setAttribute('aria-pressed',String(id===selected));
  opts.append(b);b.onclick=()=>selectFeature(id);
  b.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const i=featureIds.indexOf(id), shift=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1;
    const to=e.key==='Home'?0:e.key==='End'?featureIds.length-1:(i+shift+featureIds.length)%featureIds.length;
    opts.children[to].focus();selectFeature(featureIds[to]);
  };
}
for(const event of ['play','pause','ended','volumechange','timeupdate','loadedmetadata','error'])feature.addEventListener(event,refreshControls);
feature.muted=true;feature.controls=false;controls.hidden=false;cover.hidden=false;
cover.onclick=()=>{heroPaused=false;feature.muted=!wantsAudio;play(feature);$('.feature-play').focus({preventScroll:true})};
$('.feature-play').onclick=()=>{if(feature.paused){heroPaused=false;feature.muted=!wantsAudio;play(feature)}else{heroPaused=true;feature.pause()}};
$('.feature-audio').onclick=()=>{wantsAudio=feature.muted;feature.muted=!wantsAudio};
$('.feature-zoom').onclick=()=>show(selected,false,feature.currentTime);
scrub.oninput=()=>{if(Number.isFinite(feature.duration))feature.currentTime=feature.duration*scrub.value/100};
const grid=$('#grid'), status=$('#shelf-status');
const railPrev=$('#rail-prev'), railNext=$('#rail-next'), railToggle=$('#rail-auto'), railPosition=$('#rail-position');
const railPreview=document.createElement('video');
railPreview.className='rail-preview';
railPreview.preload='none';railPreview.muted=true;railPreview.playsInline=true;
railPreview.setAttribute('muted','');railPreview.setAttribute('playsinline','');
railPreview.setAttribute('aria-hidden','true');railPreview.tabIndex=-1;
let chosen=[],filter='all',active=0,source='',railAuto=!reduce.matches,frame=0,scrollTimer=0,ignoreScrollUntil=0;
let heroPaused=false;
const order=[...clips.filter(c=>isMitV3(c.id)).map(c=>c.id),'pdf','daily-vlog','exp','sheet','app','talking-head','car','check-var'];
const videos=[feature,railPreview,cinema];
for(const video of videos)video.addEventListener('play',()=>videos.forEach(other=>{if(other!==video)other.pause()}));
function visibleRatio(node){
  const r=node.getBoundingClientRect();
  return r.height ? Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/Math.min(r.height,innerHeight) : 0;
}
function present(video){
  if(video.paused&&!video.ended)play(video);
}
function queueSync(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;syncPlayback()});
}
function syncPlayback(){
  if(document.hidden||dlg.open){stopFeatured();railPreview.pause();return}
  const card=grid.children[active];
  const railVisible=railAuto&&!reduce.matches&&card&&visibleRatio(card.querySelector('.cover'))>=.57;
  if(railVisible){
    stopFeatured();
    const clip=chosen[active];
    if(source!==clip.id){
      railPreview.pause();railPreview.hidden=true;source=clip.id;
      railPreview.src=clipURL(clip.id);railPreview.poster=poster(clip.id);
      card.querySelector('.cover').append(railPreview);
    }
    present(railPreview);return;
  }
  railPreview.pause();
  if(visibleRatio(feature)>=.42 && !reduce.matches && !heroPaused)present(feature);
  else if(visibleRatio(feature)<.24)stopFeatured();
}
function refreshRail(){
  railPrev.disabled=chosen.length<2;
  railNext.disabled=chosen.length<2;
  railToggle.setAttribute('aria-pressed',String(railAuto&&!reduce.matches));
  railToggle.textContent=railAuto&&!reduce.matches?'Dừng tự chạy':'Tự chạy';
  railToggle.disabled=reduce.matches;
  railPosition.textContent=chosen.length?(active+1)+' / '+chosen.length:'0 / 0';
  [...grid.children].forEach((card,i)=>card.classList.toggle('rail-current',i===active));
}
function selectRail(index,move=false){
  if(!chosen.length)return;
  active=(index+chosen.length)%chosen.length;
  if(move){
    const card=grid.children[active];
    ignoreScrollUntil=performance.now()+650;
    grid.scrollTo({left:grid.scrollLeft+card.getBoundingClientRect().left-grid.getBoundingClientRect().left,behavior:reduce.matches?'instant':'smooth'});
  }
  refreshRail();queueSync();
}
function display(){
  chosen=filter==='all'?[...order.map(lookup),...clips.filter(c=>!order.includes(c.id))]:clips.filter(c=>c.category===filter);
  railPreview.pause();railPreview.remove();railPreview.removeAttribute('src');railPreview.load();source='';
  grid.innerHTML=chosen.map(c=>'<div role="listitem"><button type="button" data-open="'+c.id+'" class="clip" aria-label="Phát '+c.title+', '+c.label+', '+c.length+' giây"><span class="cover"><img loading="lazy" width="360" height="640" alt="" src="'+poster(c.id)+'"><span class="play">'+icon('play')+'</span><span class="duration">'+clock(c.length)+'</span></span><b>'+c.title+'</b><small>'+c.label+(c.rate?' · '+c.rate:'')+'</small></button></div>').join('');
  grid.scrollTo({left:0,behavior:'instant'});
  ignoreScrollUntil=0;active=0;status.textContent=chosen.length+' video · Vuốt ngang để xem thêm';
  refreshRail();queueSync();
}
railPrev.onclick=()=>selectRail(active-1,true);
railNext.onclick=()=>selectRail(active+1,true);
railToggle.onclick=()=>{railAuto=!railAuto;if(!railAuto)railPreview.pause();refreshRail();queueSync()};
railPreview.addEventListener('playing',()=>{railPreview.hidden=false});
railPreview.addEventListener('ended',()=>{
  if(!railAuto||reduce.matches||dlg.open||visibleRatio(grid)<.45||grid.contains(document.activeElement))return;
  selectRail(active+1,true);
});
grid.addEventListener('scroll',()=>{
  clearTimeout(scrollTimer);
  scrollTimer=setTimeout(()=>{
    if(performance.now()<ignoreScrollUntil)return;
    const bounds=grid.getBoundingClientRect();
    const cards=[...grid.children];
    const first=cards.findIndex(card=>card.getBoundingClientRect().left>=bounds.left-12&&card.getBoundingClientRect().left<bounds.right);
    if(first!==-1)selectRail(first);
  },130);
},{passive:true});
grid.addEventListener('pointerdown',()=>{ignoreScrollUntil=0},{passive:true});
grid.addEventListener('focusin',e=>{
  const card=e.target.closest('[role=listitem]');
  if(card){ignoreScrollUntil=0;selectRail([...grid.children].indexOf(card))}
});
window.addEventListener('scroll',queueSync,{passive:true});
window.addEventListener('resize',queueSync,{passive:true});
if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(queueSync,{threshold:[0,.24,.42,.57,.8,1]});
  observer.observe(feature);observer.observe(grid);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cinema.pause();stopFeatured();railPreview.pause()}
  else queueSync();
});
reduce.addEventListener?.('change',()=>{
  railAuto=!reduce.matches;
  if(reduce.matches){heroPaused=true;stopFeatured();railPreview.pause()}
  else heroPaused=false;
  refreshRail();queueSync();
});
function highlight(attribute,button){$$('['+attribute+']').forEach(el=>el.setAttribute('aria-pressed',String(el===button)))}
$$('[data-filter]').forEach(b=>b.onclick=()=>{
  highlight('data-filter',b);filter=b.dataset.filter;display();
});
display();
let playerList=clips,playing;
function show(id,fromLibrary=false,resume=0){
  if(!dlg.open){
    playerList=fromLibrary?chosen:clips;
    returnFromDialog=document.activeElement;
    dlg.showModal();stopFeatured();railPreview.pause();
  }
  const c=lookup(id); playing=playerList.indexOf(c);
  $('#cin-title').textContent=c.title;
  $('#cin-label').textContent=c.label+' · '+clock(c.length)+(c.rate?' · '+c.rate:'');
  $('#cin-meta').textContent=c.info;
  $('#cin-direct').href=clipURL(id);
  $('#slides').hidden=id!=='car';
  $('#slides').innerHTML=id!=='car'?'':[1,2,3,4,5].map(i=>'<a href="../anh/b-bs-slide-'+i+'.webp" target="_blank" rel="noopener"><img alt="Mở ảnh '+i+'" src="../anh/b-bs-slide-'+i+'.webp"></a>').join('');
  $$('.caption button').forEach(b=>b.hidden=playerList.length<2);
  dlg.scrollTop=0;
  cinema.muted=true;cinema.poster=poster(id);cinema.src=clipURL(id);
  cinema.setAttribute('aria-label',c.title);
  if(resume)cinema.currentTime=resume;
  play(cinema);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)show(b.dataset.open,grid.contains(b))});
function next(d){show(playerList[(playing+d+playerList.length)%playerList.length].id)}
$('.caption .back').onclick=()=>next(-1);
$('.caption .forward').onclick=()=>next(1);
$('#cin-x').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
dlg.onclose=()=>{cinema.pause();cinema.removeAttribute('src');cinema.load();returnFromDialog?.focus({preventScroll:true});queueSync()};
$$('[data-view]').forEach(b=>b.onclick=()=>{
  highlight('data-view',b);
  $$('.desk>div').forEach(panel=>panel.hidden=panel.id!==b.dataset.view);
});
$$('[data-go]').forEach(b=>b.onclick=()=>{
  $('[data-view="'+b.dataset.go+'"]').click();
  const panel=$('#'+b.dataset.go);panel.tabIndex=-1;panel.focus({preventScroll:true});
});
const commands={win:'winget install Python.Python.3.12\nwinget install Gyan.FFmpeg',mac:'brew install python ffmpeg',linux:'sudo apt install python3 python3-venv ffmpeg'};
$$('[data-os]').forEach(b=>b.onclick=()=>{
  highlight('data-os',b);
  const python=b.dataset.os==='win'?'python':'python3';
  $('#install').textContent=commands[b.dataset.os];
  $('#check').textContent=python+' --version';
  $('#pillow').textContent=python+' -m pip install pillow';
  $('#draft').textContent=python+' scripts/dung.py vi-du/tung-buoc dung --nhap';
});
$$('[data-copy]').forEach(b=>{const label=b.textContent;b.onclick=async()=>{
  const el=$('#'+b.dataset.copy);
  try{await navigator.clipboard.writeText(el.textContent);b.textContent='Đã chép'}
  catch{const r=document.createRange();r.selectNodeContents(el);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);b.textContent='Chọn Sao chép'}
  setTimeout(()=>b.textContent=label,2400);
}});
$$('[data-img]').forEach(b=>b.onclick=()=>{
  highlight('data-img',b);
  $('#full').href=$('#capture').src='../anh/b-bs-freecut-'+b.dataset.img+'.webp';
  $('#capture').alt=b.textContent+' FreeCut, mở ảnh lớn trong tab mới';
});
})();

(() => {
  const bg = document.querySelector('.nav.thanh .lynx-brand-with-audio > .lynx-sound-button');
  // Keep the site's opt-in music as a separate bottom corner control, not next to the logo.
  if (bg) {
    const shell = document.createElement('div');
    shell.className = 'lynx-studio-music';
    document.body.append(shell);
    shell.append(bg);
  }
  const form = document.querySelector('#register .wl-form');
  if(!form)return;
  const real = location.protocol==='https:' &&
     ['lynxai.vn','www.lynxai.vn'].includes(location.hostname) &&
     /^\/bo-skill-dung-video\/(?:index\.html)?$/.test(location.pathname);
  const button = form.querySelector('.wl-gui'), status = form.querySelector('.wl-tb');
  const message = (line) => { status.hidden=false; status.textContent=line; };
  if(!real){
    button.disabled=true;
    document.getElementById('reg-testing').hidden=false;
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!real) return;
    const email = form.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){
      message('Bạn nhập địa chỉ email hợp lệ nhé.');
      form.elements.email.focus();
      return;
    }
    if (form.elements.website.value) {
      message('Đã gửi yêu cầu đăng ký.');
      form.reset();
      return;
    }
    const endpoint = form.dataset.endpoint?.trim();
    if(!endpoint){
      message('Chưa thể nhận đăng ký lúc này. Bạn thử lại sau nhé.');
      return;
    }
    button.disabled = true;
    message('Đang gửi…');
    const body = new URLSearchParams({
      email,interest: form.elements.interest.value,
      source_page: location.pathname,
      timestamp: new Date().toISOString()
    });
    try {
      await fetch(endpoint, {method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body});
      try{localStorage.setItem('lynxai_wl_hide_until',String(Date.now()+7*24*60*60*1000))}catch(_){}
      message('Đã gửi yêu cầu. Bạn kiểm tra hộp thư để nhận thông tin từ Lynx AI nhé.');
      form.reset();
    } catch {
      message('Chưa gửi được. Bạn kiểm tra kết nối rồi thử lại nhé.');
    } finally {button.disabled=false;}
  });
  form.parentElement.classList.add("wl-ready");
})();
