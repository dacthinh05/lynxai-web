(()=>{
'use strict';
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const icon = id => '<svg class="ico" aria-hidden="true"><use href="#' + id + '"></use></svg>';
const reduce = window.matchMedia('(prefers-reduced-motion:reduce)');
const pad = n => String(n).padStart(2, '0');
const clock = t => Math.floor(t / 60) + ':' + pad(Math.floor(t % 60));
const clipURL = id => '../anh/b-bs-v-' + id + '.mp4';
const poster = id => '../anh/b-bs-p-' + id + '.webp';
const clips = [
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
  label:category==='channel'?'Kênh Lynx AI':'Creator Pro',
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
const reduced=()=>reduce.matches||Boolean(navigator.connection?.saveData);
let selected='daily-vlog', onScreen=false, manualPause=reduced(), wantsAudio=false;
const featureIds=['daily-vlog','pdf','exp','beauty-spa'];
const pickLabel={'daily-vlog':'Vlog buổi sáng','pdf':'Quét PDF không dính logo','exp':'Giải thích quy trình','beauty-spa':'Làm đẹp trước / sau'};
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
}
function watchFeatured(){
  if(!onScreen||document.hidden||dlg.open){
    feature.pause();
    feature.muted=true;wantsAudio=false;
  }else if(!manualPause){feature.muted=!wantsAudio;play(feature)}
}
feature.muted=true;
feature.controls=false;
controls.hidden=false;
function selectFeature(id){
  if(id===selected)return;
  const clip=lookup(id);selected=id;
  feature.muted=true;wantsAudio=false;manualPause=reduced();
  feature.poster=poster(id);feature.src=clipURL(id);
  feature.setAttribute('aria-label','Video mẫu: '+clip.title);
  for(const b of opts.children)b.setAttribute('aria-pressed',String(b.dataset.feature===id));
  refreshControls();watchFeatured();
}
for(const id of featureIds){
  const c=lookup(id), b=document.createElement('button');
  b.type='button';b.className='studio-choice';b.dataset.feature=id;
  b.setAttribute('aria-pressed',String(id===selected));
  const pic=document.createElement('img');
  pic.src=poster(id);pic.alt='';pic.width=29;pic.height=45;pic.decoding='async';
  const text=document.createElement('span'), heading=document.createElement('b'), tag=document.createElement('small');
  heading.textContent=pickLabel[id];tag.textContent=c.label;
  text.append(heading,tag);b.append(pic,text);opts.append(b);
  b.onclick=()=>selectFeature(id);
  b.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const i=featureIds.indexOf(id), shift=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1;
    const to=e.key==='Home'?0:e.key==='End'?featureIds.length-1:(i+shift+featureIds.length)%featureIds.length;
    const dest=opts.children[to];
    dest.focus();dest.scrollIntoView({block:'nearest',inline:'nearest'});selectFeature(featureIds[to]);
  };
}
for(const event of ['play','pause','volumechange','timeupdate','loadedmetadata','error'])feature.addEventListener(event,refreshControls);
$('.feature-play').onclick=()=>{
  manualPause=!feature.paused;
  if(manualPause)feature.pause();
  else{feature.muted=!wantsAudio;play(feature)}
};
$('.feature-audio').onclick=()=>{
  wantsAudio=feature.muted;feature.muted=!wantsAudio;
  if(wantsAudio&&feature.paused){manualPause=false;play(feature)}
};
$('.feature-zoom').onclick=()=>show(selected,false,feature.currentTime);
scrub.oninput=()=>{if(Number.isFinite(feature.duration))feature.currentTime=feature.duration*scrub.value/100;};
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  onScreen=entries[0].intersectionRatio>.28;watchFeatured();
},{threshold:[0,.28]}).observe(feature);
else onScreen=true;
document.addEventListener('visibilitychange',()=>{if(document.hidden)cinema.pause();watchFeatured()});
reduce.addEventListener?.('change',()=>{if(reduce.matches){manualPause=true;feature.pause()}});
refreshControls();watchFeatured();
const grid=$('#grid'),back=$('.arrows .back'),forward=$('.arrows .forward');
let chosen=clips;
function arrows(){
  back.disabled=grid.scrollLeft<3;
  forward.disabled=(grid.scrollWidth-grid.clientWidth-grid.scrollLeft)<3;
}
function display(filter='all'){
  chosen=clips.filter(c=>filter==='all'||c.category===filter);
  grid.innerHTML=chosen.map(c=>'<button data-open="'+c.id+'" class="clip" aria-label="Phát '+c.title+', '+c.label+', '+c.length+' giây"><span class="cover"><img loading="lazy" width="360" height="640" alt="" src="'+poster(c.id)+'"><span class="play">'+icon('play')+'</span><span class="duration">'+clock(c.length)+'</span></span><b>'+c.title+'</b><small>'+c.label+(c.rate?' · '+c.rate:'')+'</small></button>').join('');
  grid.scrollLeft=0;arrows();
}
function highlight(attribute,button){$$('['+attribute+']').forEach(el=>el.setAttribute('aria-pressed',String(el===button)))}
$$('[data-filter]').forEach(b=>b.onclick=()=>{
  highlight('data-filter',b);display(b.dataset.filter);
  if(b.parentElement.clientWidth<b.parentElement.scrollWidth)b.parentElement.scrollLeft=b.offsetLeft-b.parentElement.offsetLeft-24;
});
grid.onscroll=arrows;
window.addEventListener('resize',arrows);
function scroll(dir){
  const step=$('.clip',grid).offsetWidth+parseFloat(getComputedStyle(grid).columnGap);
  grid.scrollBy({left:dir*step*Math.max(1,Math.floor(grid.clientWidth/step)),behavior:reduce.matches?'instant':'smooth'});
}
back.onclick=()=>scroll(-1);forward.onclick=()=>scroll(1);
display();
let playerList=clips,playing;
function show(id,fromLibrary=false,resume=0){
  if(!dlg.open){
    playerList=fromLibrary?chosen:clips;
    dlg.showModal();watchFeatured();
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
dlg.onclose=()=>{cinema.pause();cinema.removeAttribute('src');cinema.load();watchFeatured()};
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
