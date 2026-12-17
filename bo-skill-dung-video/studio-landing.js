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
  ['exp','Kể một quy trình',16,'motion','Hình minh họa và đồng hồ chuyển động theo lời giải thích.'],
  ['sheet','Đọc nhanh bảng tính',15,'motion','Làm nổi bật ô cần xem và cuộn số đến kết quả đối chiếu.'],
  ['alert','Cảnh báo pháp lý',15,'motion','Thẻ cảnh báo bật lên theo nhịp. Tình huống trong video chỉ dùng minh họa cách dựng.'],
  ['app','Giới thiệu ứng dụng',20,'motion','Cận cảnh thao tác trên màn hình kết hợp tiếng động, không dùng giọng đọc.'],
  ['car','Carousel 5 trang',18,'slide','Bộ 5 hình tỉ lệ 4:5 kèm video. Mở từng ảnh bên dưới để xem cỡ lớn.'],
  ['hero','Giới thiệu Studio Kit',46,'motion','Video giới thiệu bộ công cụ. Bản xem này chỉ để trình chiếu, không kèm trong gói tải.'],
  ['tin','Bản tin: sửa riêng một món',28,'channel','Clip đã đăng trên kênh Lynx AI về cách sửa một chi tiết trong ảnh. Không có trong gói tải.'],
  ['pdf','Quét PDF không dính logo',25,'channel','Cách dùng OpenScan để quét tài liệu trên Android. Đây là clip trên kênh Lynx AI, không có trong gói tải.']
].map(([id,title,length,category,info])=>({id,title,length,category,info,
  label:category==='channel'?'Kênh Lynx AI':'Creator Pro',
  rate:category==='auto'?'30 fps':category==='channel'?'':'60 fps'}));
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
[6,14,21,10,24,15,7].forEach((s,i)=>{const bar=document.createElement('i');bar.style.setProperty('--size',s+'px');bar.style.setProperty('--d',-i*.25+'s');$('.meter').append(bar)});
// Only the central film is loaded. Scrolling away, hiding the tab or opening
// a dialog pauses it. Never resume audible playback without a fresh gesture.
const sample=$('#sample'), slider=$('.track input'), screenButton=$('.screen'), dlg=$('#cinema'), cinema=$('#cin-video');
let current='daily-vlog',manualPause=reduce.matches||!!navigator.connection?.saveData,visible=false;
const play=v=>v.play().catch(()=>{if(v===sample)sync()});
function sync(){
  const paused=sample.paused;
  $('.toggle').innerHTML=icon(paused?'play':'pause');
  $('.toggle').setAttribute('aria-label',paused?'Phát':'Tạm dừng');
  $('.sound').innerHTML=icon(sample.muted?'mute':'sound');
  $('.sound').setAttribute('aria-label',sample.muted?'Bật tiếng':'Tắt tiếng');
  screenButton.classList.toggle('live',!paused);
}
function watch(){
  if(visible && !document.hidden && !dlg.open){
    if(!manualPause){sample.muted=true;play(sample)}
  } else {
    if(!sample.muted){manualPause=true;sample.muted=true}
    sample.pause();
  }
}
sample.controls=false;
screenButton.hidden=false;
sample.muted=true;
['play','pause','volumechange','error'].forEach(event=>sample.addEventListener(event,sync));
sample.addEventListener('timeupdate',()=>{
  if(!Number.isFinite(sample.duration))return;
  slider.value=100*sample.currentTime/sample.duration;
  slider.style.setProperty('--pct',slider.value+'%');
  slider.setAttribute('aria-valuetext',clock(sample.currentTime)+' / '+clock(Math.round(sample.duration)));
  $('.clock').textContent=clock(sample.currentTime);
});
slider.oninput=()=>{if(Number.isFinite(sample.duration))sample.currentTime=slider.value*sample.duration/100};
$('.toggle').onclick=screenButton.onclick=()=>{
  manualPause=!sample.paused;
  manualPause?sample.pause():play(sample);
};
$('.sound').onclick=()=>{
  sample.muted=!sample.muted;
  if(sample.paused&&!sample.muted){manualPause=false;play(sample)}
};
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{visible=entries[0].intersectionRatio>.28;watch()},{threshold:[0,.28]}).observe(sample);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cinema.pause();watch()});
reduce.addEventListener?.('change',e=>{if(e.matches){manualPause=true;sample.pause()}});
$$('.wing').forEach(el=>el.onclick=()=>{
  const next=lookup(el.dataset.pick);
  el.dataset.pick=current;
  el.setAttribute('aria-label','Xem mẫu '+lookup(current).title);
  $('img',el).src=poster(current);
  current=next.id;
  sample.muted=true;
  sample.setAttribute('aria-label','Mẫu '+next.label+': '+next.title);
  sample.poster=poster(current);sample.src=clipURL(current);
  $('.now b').textContent=next.title;$('.end').textContent=clock(next.length);
  manualPause=false;play(sample);
});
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
    sample.pause();sample.muted=true;
    dlg.showModal();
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
$('.zoom').onclick=()=>show(current,false,sample.currentTime);
function next(d){show(playerList[(playing+d+playerList.length)%playerList.length].id)}
$('.caption .back').onclick=()=>next(-1);
$('.caption .forward').onclick=()=>next(1);
$('#cin-x').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
dlg.onclose=()=>{cinema.pause();cinema.removeAttribute('src');cinema.load();watch()};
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
