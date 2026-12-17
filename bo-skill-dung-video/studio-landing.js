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
// One MP4 element per real sample, moved to its visible copy when needed.
// Decorative duplicates share the exact measured width of the accessible set.
const dlg=$('#cinema'), cinema=$('#cin-video');
const play=v=>v.play().catch(()=>{});
const viewport=$('#reel-viewport'), track=$('.reel-track',viewport);
const controls=$('.reel-controls'), switcher=$('.reel-toggle');
const lowData=!!navigator.connection?.saveData;
const speed=60;
let optedIn=false, stopped=false, keyboard=false, inView=false;
let offset=0, width=0, pitch=0, windowWidth=0, last=performance.now();
let raf=0, mediaAt=0, drag=null, swallowUntil=0;
const railOrder=['daily-vlog','pdf','beauty-spa','talking-head','exp','sheet','alert','app','car','hero','tin'];
const media=railOrder.map(id=>lookup(id)).map(c=>{
  const v=document.createElement('video');
  v.loop=v.muted=v.defaultMuted=v.playsInline=v.disablePictureInPicture=true;
  v.preload='none';v.setAttribute('aria-hidden','true');v.tabIndex=-1;
  v.addEventListener('loadeddata',()=>v.classList.add('ready'));
  const card=document.createElement('button');
  card.type='button';card.className='reel-card';card.dataset.open=c.id;
  card.setAttribute('aria-label','Phát mẫu '+c.title+', '+c.label);
  const frame=document.createElement('span');frame.className='portrait';
  const img=document.createElement('img');
  img.src=poster(c.id);img.alt='';img.width=360;img.height=640;
  img.decoding='async';img.draggable=false;
  frame.append(img);card.append(frame);
  const badge=document.createElement('span');
  badge.className='badge';badge.textContent=c.label;card.append(badge);
  const cap=document.createElement('span');cap.className='reel-caption';
  const title=document.createElement('b');title.textContent=c.title;
  const badgePlay=document.createElement('span');badgePlay.className='reel-play';badgePlay.innerHTML=icon('play');
  cap.append(title,badgePlay);card.append(cap);
  const twin=document.createElement('div');twin.className=card.className;twin.dataset.open=c.id;
  twin.append(...card.cloneNode(true).childNodes);
  return {c,v,card,twin,pending:false};
});
const set=document.createElement('div'), copy=document.createElement('div');
set.className=copy.className='reel-set';
copy.setAttribute('aria-hidden','true');
media.forEach(o=>{set.append(o.card);copy.append(o.twin)});
track.append(set,copy);controls.hidden=false;
const still=()=>!optedIn&&(reduce.matches||lowData);
const canRun=()=>inView&&!stopped&&!still()&&!keyboard&&!drag&&!dlg.open&&!document.hidden;
let cardHeight=0, lanePad=0;
const stock=$('.reel-stock'), stockBase=$('.base',stock), stockLip=$('.lip',stock);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const small=()=>windowWidth<740;
function bendAt(x){
  const center=x/windowWidth, u=(center-.5)*2;
  const strength=clamp((Math.abs(u)-.56)/.61,0,1);
  const curled=Math.sin(strength*Math.PI/2);
  const shift=-u*(small()?7:Math.min(43,windowWidth*.031));
  const tail=curled*curled*(small()?10:20);
  const twist=curled*(small()?16:33);
  return {
    y:shift+tail,
    z: -(small()?2.4:4.2) + Math.sign(u)*curled*curled*(small()?4:8),
    turn:Math.sign(u)*-twist,
    scale:1-curled*curled*(small()?.09:.16),
    light:1-curled*(small()?.13:.29)
  };
}
function drawStock(){
  if(!windowWidth||!cardHeight)return;
  const length=viewport.clientHeight, half=cardHeight/2;
  const rails=parseFloat(getComputedStyle(viewport).getPropertyValue('--perforation'))||13;
  const segments=Array.from({length:35},(_,i)=>-1+(windowWidth+2)*i/34);
  const coord=(x,sign)=>{
    const b=bendAt(x);
    return x.toFixed(1)+','+(lanePad+half+b.y+sign*b.scale*(half+rails)).toFixed(1);
  };
  const up=segments.map(x=>coord(x,-1)).join('L');
  const down=[...segments].reverse().map(x=>coord(x,1)).join('L');
  stock.setAttribute('viewBox','0 0 '+windowWidth+' '+length);
  stockBase.setAttribute('d','M'+up+'L'+down+'Z');
  stockLip.setAttribute('d','M'+up+' M'+down);
}
function shape(){
  if(!windowWidth||still())return;
  for(let i=0;i<media.length;i++){
    const o=media[i],center=i*pitch-offset+o.card.offsetWidth/2;
    [o.card,o.twin].forEach((card,copyIndex)=>{
      const x=center+copyIndex*width;
      if(x<-pitch||x>windowWidth+pitch)return;
      const b=bendAt(x);
      card.style.transform='translate3d(0,'+b.y.toFixed(2)+'px,0) perspective(760px) rotateY('+b.turn.toFixed(2)+'deg) rotateZ('+b.z.toFixed(2)+'deg) scale('+b.scale.toFixed(4)+')';
      card.style.filter='brightness('+b.light.toFixed(3)+')';
    });
  }
}

function size(){
  windowWidth=viewport.clientWidth;
  width=set.getBoundingClientRect().width;
  pitch=parseFloat(getComputedStyle(media[0].card).width)+parseFloat(getComputedStyle(set).columnGap);
  cardHeight=media[0].card.offsetHeight;lanePad=parseFloat(getComputedStyle(viewport).paddingTop);drawStock();
}
function norm(x){return width?((x%width)+width)%width:0}
function draw(){track.style.transform='translate3d('+(-offset)+'px,0,0)';shape()}
function silence(){
  for(const {v} of media){if(!v.paused)v.pause()}
}
function films(){
  if(!canRun()){silence();return}
  const cardWidth=media[0].card.offsetWidth;
  const lead=90, entering=[];
  for(let i=0;i<media.length;i++){
    const item=media[i], {c,v,card,twin}=item, from=i*pitch-offset;
    const target=from+cardWidth>0?card:twin;
    const left=target===card?from:from+width;
    const overlap=Math.min(left+cardWidth,windowWidth)-Math.max(left,0);
    if(overlap>Math.min(18,cardWidth/5))entering.push({item,target,overlap});
    else if(left<windowWidth+lead&&left>=windowWidth&&!v.src){v.preload='metadata';v.src=clipURL(c.id)}
    if(overlap<=Math.min(18,cardWidth/5)&&!v.paused)v.pause();
  }
  entering.sort((a,b)=>b.overlap-a.overlap);
  entering.forEach(({item,target},i)=>{
    const {v,c}=item;
    if(i>=9){if(!v.paused)v.pause();return;}
    const holder=$('.portrait',target);
    if(v.parentNode!==holder){
      if(v.parentNode&&typeof holder.moveBefore==='function')holder.moveBefore(v,null);
      else holder.append(v);
    }
    if(!v.src)v.src=clipURL(c.id);
    if(v.paused&&!item.pending){
      item.pending=true;v.muted=true;
      v.play().catch(()=>{}).finally(()=>item.pending=false);
    }
  });
}
function advance(now){
  raf=0;
  if(!canRun()){silence();return}
  const dt=Math.min(250,now-last);last=now;
  offset=norm(offset+speed*dt/1000);draw();
  if(now-mediaAt>125){mediaAt=now;films()}
  raf=requestAnimationFrame(advance);
}
function wake(){
  if(canRun()){
    if(!raf){last=performance.now();films();raf=requestAnimationFrame(advance)}
  }else{
    if(raf){cancelAnimationFrame(raf);raf=0}
    silence();
  }
}
function control(){
  const paused=stopped||still();
  switcher.querySelector('svg use').setAttribute('href',paused?'#play':'#pause');
  $('span',switcher).textContent=still()?'Cho chạy':paused?'Tiếp tục':'Tạm dừng';
  switcher.setAttribute('aria-label',still()?'Chạy dải mẫu':paused?'Tiếp tục dải mẫu':'Tạm dừng dải mẫu');
  viewport.classList.toggle('still',still());
  viewport.setAttribute('aria-label',paused?'Dải 11 mẫu. Bấm một mẫu để xem video.':'Dải 11 video mẫu tự chạy tắt tiếng. Bấm một mẫu để mở.');
  size();draw();wake();
}
switcher.onclick=()=>{
  if(still()){offset=norm(viewport.scrollLeft);optedIn=true;stopped=false;viewport.scrollLeft=0}
  else stopped=!stopped;
  keyboard=false;control();
};
function paginate(i){
  if(still())viewport.scrollBy({left:i*pitch,behavior:'instant'});
  else{offset=norm(offset+i*pitch);draw();films()}
}
$('.reel-prev').onclick=()=>paginate(-1);
$('.reel-next').onclick=()=>paginate(1);
// Keyboard navigation brings the original accessible card into the viewport.
// Pointer hover never pauses. Touch/pointer drag pauses only while held.
viewport.addEventListener('focusin',e=>{
  const card=e.target.closest('.reel-card');
  if(!card||!set.contains(card)||!card.matches(':focus-visible')||still())return;
  keyboard=true;
  const current=media.findIndex(item=>item.card===card), left=current*pitch-offset;
  if(left<0||left+pitch>windowWidth){offset=norm(current*pitch);draw()}
  wake();
});
viewport.addEventListener('focusout',()=>{
  requestAnimationFrame(()=>{if(!set.contains(document.activeElement)){keyboard=false;wake()}});
});
viewport.addEventListener('pointerdown',e=>{
  if(still()||e.button>0)return;
  keyboard=false;drag={id:e.pointerId,x:e.clientX,current:offset,moved:false};wake();
});
viewport.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(dx)<7)return;
  if(!drag.moved){drag.moved=true;viewport.classList.add('dragging');viewport.setPointerCapture(e.pointerId)}
  offset=norm(drag.current-dx);draw();
});
function endDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.moved)swallowUntil=performance.now()+340;
  drag=null;viewport.classList.remove('dragging');wake();
}
viewport.addEventListener('pointerup',endDrag);
viewport.addEventListener('pointercancel',endDrag);
window.addEventListener('pointerup',endDrag);
viewport.addEventListener('click',e=>{
  if(performance.now()<swallowUntil&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
},true);
if('ResizeObserver' in window)new ResizeObserver(()=>{
  const old=width;size();
  if(old)offset=norm(offset/old*width);
  draw();films();
}).observe(viewport);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;wake()}).observe(viewport);
else inView=true;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)cinema.pause();
  wake();
});
reduce.addEventListener?.('change',()=>{optedIn=false;control()});
control();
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
function show(id,fromLibrary=false){
  if(!dlg.open){
    playerList=fromLibrary?chosen:clips;
    dlg.showModal();wake();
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
  play(cinema);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)show(b.dataset.open,grid.contains(b))});
function next(d){show(playerList[(playing+d+playerList.length)%playerList.length].id)}
$('.caption .back').onclick=()=>next(-1);
$('.caption .forward').onclick=()=>next(1);
$('#cin-x').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
dlg.onclose=()=>{cinema.pause();cinema.removeAttribute('src');cinema.load();keyboard=false;wake()};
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
