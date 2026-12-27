/* Trang Dựng video, kiểu tiệm băng đĩa: kệ hộp, hai chiếc tivi, khung xem lớn, chép lệnh, form. Danh sách phim nằm ở phim.js. */
(()=>{
'use strict';
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const P=window.PHIM,goc=document.documentElement,saveData=!!navigator.connection?.saveData;
const giam=matchMedia('(prefers-reduced-motion: reduce)'),dienThoai=matchMedia('(max-width:759px)');
goc.classList.add('js');
const phim=id=>P.clips.find(c=>c.id===id),giay=c=>c.length+' giây',nghe=c=>c.trade.split(',')[0];
const tao=(t,a={})=>Object.assign(document.createElement(t),a);
const LOA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

// Phông tiêu đề chỉ có chữ hoa, nên đơn vị m² phải mượn phông thân bài để khỏi thành M².
const tua=(o,s)=>o.replaceChildren(...s.split(/(m²)/).map(x=>x==='m²'?tao('span',{className:'dong',textContent:x}):x));

/* Hộp phim: vỏ màu là hình có sẵn, bìa là ảnh của phim */
const MAU=['do','lam','vang','la','tim','den'],MAU_NAM=['lam','do','vang'];
function hop(c,i,nam){
  const b=tao('button',{type:'button',className:'hop'+(nam?' nam':'')});b.dataset.id=c.id;
  b.setAttribute('aria-label',(c.group==='goi'?'Xem phim ':'Rút hộp '+nghe(c)+': ')+c.title+', '+giay(c)+(c.wide&&!nam?', chiếu ở tivi nằm phía dưới':''));
  b.innerHTML='<span class="vo '+(nam?'nam':'doc')+'"><img alt="" src="tiem/'+(nam?'ngang-'+MAU_NAM[i%3]:'hop-'+MAU[i%6])+'.webp?v=2"><span class="bia"></span></span><span class="cho" aria-hidden="true">Đang chiếu</span>';
  const bia=tao('img',{alt:'',decoding:'async',draggable:false,loading:'lazy'});
  bia.onerror=()=>{bia.onerror=null;bia.src=c.posterURL};   // chưa có bìa thu nhỏ thì dùng bìa lớn
  bia.src=nam&&c.group!=='phim-ngang'?c.posterURL:c.thumbURL;   // phim ngang có mặt trên kệ chính thì bìa nhỏ là bìa đứng
  $('.bia',b).append(bia);return b;
}
const len=P.clips.filter(c=>c.group!=='goi'&&c.group!=='phim-ngang'),nam=P.clips.filter(c=>c.wide),goi=P.clips.filter(c=>c.group==='goi');
const ke=$('#ke'),tu=$('#tu');
ke.append(tao('i',{className:'noc'}),...len.map((c,i)=>hop(c,i)));
const trang=tao('a',{className:'hop trang',href:'#moi-lam-clip'});
trang.innerHTML='<span class="vo doc"><img alt="" src="tiem/hop-trang.webp?v=2"><span class="bia">Phim của tiệm bạn</span></span>';ke.append(trang);
tu.classList.toggle('nhieu',len.length>11);
const hangNam=tao('div',{className:'hang-ngang'});hangNam.style.setProperty('--n',Math.max(3,Math.min(nam.length,4)));
hangNam.append(tao('i',{className:'van'}),...nam.map((c,i)=>hop(c,i,true)));$('#ke-ngang').append(hangNam);
if(!nam.length)$('#phim-ngang').hidden=true;
const hangGoi=tao('div',{className:'hang-goi'});hangGoi.append(tao('i',{className:'van'}),...goi.map((c,i)=>{const b=hop(c,i+1);b.append(tao('span',{className:'ten',innerHTML:c.title+'<small>'+giay(c)+'</small>'}));return b}));$('#ke-goi').append(hangGoi);

/* Lọc theo kiểu phim hoặc theo nghề. Kệ giữ nguyên số tầng để trang không nhảy. */
const oNghe=$('#nghe'),nutNhom=$$('.nhom-nut [data-nhom]');
[...new Set(len.map(nghe))].sort((a,b)=>a.localeCompare(b,'vi')).forEach(n=>oNghe.append(tao('option',{value:n,textContent:n})));
nutNhom.forEach(b=>{const n=len.filter(c=>!b.dataset.nhom||c.group===b.dataset.nhom).length;$('span',b).textContent=n;b.hidden=!n});
$('.nhom-nut a span').textContent=nam.length;
function tang(){ke.style.setProperty('--tang',Math.max(2,Math.ceil((len.length+1)/(+getComputedStyle(tu).getPropertyValue('--cot')||6))))}
tang();addEventListener('resize',tang);
function loc(nhom,n=''){
  nutNhom.forEach(b=>b.setAttribute('aria-pressed',String(!n&&b.dataset.nhom===nhom)));
  oNghe.value=n;oNghe.parentNode.classList.toggle('dang',!!n);
  let co=0;$$('button.hop',ke).forEach(b=>{const c=phim(b.dataset.id);b.hidden=n?nghe(c)!==n:!!nhom&&c.group!==nhom;co+=!b.hidden});
  $$('[data-loi]').forEach(p=>p.classList.toggle('hien',p.dataset.loi===(n?'':nhom)));
  $('.so-hop').textContent='Trên kệ có '+co+' hộp phim.';tu.scrollLeft=0;
}
nutNhom.forEach(b=>b.onclick=()=>loc(b.dataset.nhom));oNghe.onchange=()=>loc('',oNghe.value);loc('');
for(const k of[ke,hangNam])k.addEventListener('keydown',e=>{
  const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;
  const ds=$$('.hop:not([hidden])',k),b=ds[ds.indexOf(e.target)+d];if(b){e.preventDefault();b.focus()}
});

/* Tivi: khách vào thì phim chạy không tiếng, bấm hộp thì chiếu từ đầu có tiếng */
let dung=giam.matches,sanSang=document.readyState==='complete';
const dlg=$('#xem'),player=$('video',dlg),cacTivi=[];
function Tivi(id,dau,keHop){
  const g=$('#'+id),man=$('.man',g),v=$('video',man),bao=$('.bao',man),nut=$('.tieng',g),bam=$('.bam-man',man);
  const t={g,man,v,c:dau,tieng:false,thay:0};let cho=0,khuat=0;   // khuat: tivi ra khỏi màn hơn một nhịp thì phim có tiếng tự dừng
  const nhan=()=>{const chay=t.tieng&&!v.paused;nut.innerHTML=chay?'Tạm dừng':(t.tieng?'Xem tiếp':LOA+'Bật tiếng');bam.setAttribute('aria-label',(chay?'Tạm dừng phim ':t.tieng?'Xem tiếp phim ':'Bật tiếng phim ')+t.c.title)};
  const noi=s=>{clearTimeout(cho);bao.textContent=s};
  const doi=()=>{clearTimeout(cho);cho=setTimeout(()=>{if(!v.paused&&v.readyState<3)noi('Đang tải phim…')},700)};
  function nap(){
    if(v.dataset.id===t.c.id)return;v.dataset.id=t.c.id;
    v.replaceChildren(...(t.c.subs&&!t.c.wide?[tao('track',{kind:'subtitles',srclang:'vi',label:'Tiếng Việt',src:'../anh/b-bs-s-'+t.c.id+'.vtt',default:true})]:[]));
    v.src=t.c.videoURL;
  }
  function choi(){doi();v.play().catch(e=>{noi('');if(e.name==='NotAllowedError'&&t.tieng){t.tieng=false;v.muted=v.loop=true;v.play().catch(()=>{})}nhan()})}
  t.ghi=()=>{
    const c=t.c;v.poster=c.posterURL;v.style.backgroundImage='url('+c.posterURL+')';noi('');
    $('.nghe',g).textContent=c.trade+', '+giay(c);tua($('h2',g),c.title);$('.cau',g).textContent=c.teaser;$('.mua',g).hidden=!(P.saleOpen&&P.saleIds.has(c.id));
    $$('button.hop',keHop).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===c.id)));nhan();
  };
  t.im=()=>{if(!v.paused)v.pause()};
  t.nen=()=>{   // chạy nền không tiếng khi khách đang nhìn thấy
    if(t.tieng)return;
    if(dung||saveData||!sanSang||document.hidden||dlg.open||t.thay<.35)return t.im();
    v.muted=v.loop=true;nap();if(v.paused)choi();
  };
  t.chieu=c=>{
    cacTivi.forEach(x=>{if(x!==t){x.im();x.tieng=false;x.ve()}});
    if(c!==t.c){t.c=c;t.ghi()}
    t.tieng=true;v.muted=v.loop=false;nap();if(v.readyState)v.currentTime=0;choi();nhan();
  };
  t.ve=nhan;t.bam=()=>{if(!t.tieng)t.chieu(t.c);else v.paused?choi():v.pause()};
  v.onplay=v.onpause=nhan;v.onplaying=()=>noi('');v.onwaiting=doi;
  v.onended=()=>{t.tieng=false;nhan();t.nen()};
  v.onerror=()=>{if(v.getAttribute('src')){v.removeAttribute('data-id');t.tieng=false;noi('Phim chưa tải được. Bạn bấm lại để thử lần nữa.');nhan()}};
  nut.onclick=bam.onclick=t.bam;$('.lon',g).onclick=()=>xem(t.c.id,keHop===ke?len:nam,t.tieng?v.currentTime:0);
  new IntersectionObserver(ds=>{t.thay=ds[ds.length-1].intersectionRatio;clearTimeout(khuat);if(!t.thay&&t.tieng)khuat=setTimeout(()=>t.im(),1500);t.nen()},{threshold:[0,.35,.7]}).observe(man);
  cacTivi.push(t);t.ghi();return t;
}
const doc=Tivi('tivi-doc',len.find(c=>!c.wide),ke),nga=nam.length?Tivi('tivi-ngang',nam.find(c=>c.group==='phim-ngang')||nam[0],hangNam):null;
function nen(){cacTivi.forEach(t=>t.nen())}

/* Hộp phim mẫu cạnh mascot: chạy không tiếng khi khách đang nhìn thấy, bấm thì xem lớn */
const hopMau=$('#hop-mau'),vm=$('video',hopMau);let thayMau=false;
const mau={tieng:false,ve(){},im:()=>vm.pause(),nen(){
  if(dung||saveData||!sanSang||document.hidden||dlg.open||!thayMau)return vm.pause();
  if(!vm.getAttribute('src'))vm.src=phim('rua-san').videoURL;
  vm.muted=true;vm.play().catch(()=>{});
}};
cacTivi.push(mau);
new IntersectionObserver(ds=>{thayMau=ds[ds.length-1].isIntersecting;mau.nen()},{threshold:.35}).observe(hopMau);
hopMau.onclick=()=>xem('rua-san',len);
addEventListener('load',()=>{sanSang=true;nen()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){player.pause();cacTivi.forEach(t=>t.im())}nen()});

function rut(b){
  const c=phim(b.dataset.id),t=c.wide&&nga?nga:doc,a=$('.bia',b).getBoundingClientRect(),anh=$('.bia img',b);
  if(t.c===c&&t.tieng)return t.bam();
  t.chieu(c);
  scrollTo({top:scrollY,behavior:'instant'});   // chặn lệnh cuộn còn dở (phím Tab), không thì trang trôi khỏi tivi
  // Tivi đang khuất thì kéo trang tới cho khách thấy phim.
  const m=t.man.getBoundingClientRect();
  if(m.top<-4||m.bottom>innerHeight+4)(t===nga||dienThoai.matches?t.g:$('.tiem')).scrollIntoView({behavior:dung?'auto':'smooth',block:t===nga?'center':'start'});
  if(dung||(m.top<-4||m.top>innerHeight))return;
  const im=tao('img',{alt:'',className:'bay',src:anh.currentSrc||c.posterURL});
  Object.assign(im.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});document.body.append(im);
  const dx=m.left+m.width/2-a.left-a.width/2,dy=m.top+m.height/2-a.top-a.height/2,k=`translate(${dx}px,${dy}px) scale(${m.width/a.width},${m.height/a.height})`;
  im.animate([{transform:'none'},{transform:`translateY(${-a.height*.16}px) scale(1.1)`,offset:.28,easing:'cubic-bezier(.5,0,.2,1)'},{transform:k,opacity:1,offset:.9},{transform:k,opacity:0}],{duration:680,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>{im.remove();t.man.classList.remove('nhieu');void t.man.offsetWidth;t.man.classList.add('nhieu')};
}
for(const k of[ke,hangNam])k.addEventListener('click',e=>{const b=e.target.closest('button.hop');if(b)rut(b)});
hangGoi.addEventListener('click',e=>{const b=e.target.closest('.hop');if(b)xem(b.dataset.id,goi)});

/* Nút dừng chuyển động ở đầu trang */
const nutDung=$('[data-dung]');
function datDung(x){dung=x;goc.classList.toggle('dung',x);$('span',nutDung).textContent=x?'Cho chạy lại':'Dừng chuyển động';if(x)cacTivi.forEach(t=>t.im());nen()}
nutDung.onclick=()=>datDung(!dung);giam.addEventListener('change',e=>datDung(e.matches));datDung(dung);

/* Khung xem lớn */
let ds=len,so=0,ve=null;
function ghiNguon(box,s){   // đổi [chữ](https://...) thành link
  box.hidden=!s;
  box.replaceChildren(s.startsWith('Nguồn')?'':'Nguồn: ',...s.split(/(\[[^\]]+\]\(https:\/\/[^)\s]+\))/).map(x=>{const m=x.match(/^\[([^\]]+)\]\((https:.+)\)$/);return m?tao('a',{textContent:m[1],href:m[2],target:'_blank',rel:'noopener'}):x}));
}
function xem(id,list,luc=0){
  const c=phim(id);if(!c)return;
  if(list)ds=list;
  if(!dlg.open){ve=document.activeElement;cacTivi.forEach(t=>t.im());dlg.showModal()}
  so=ds.indexOf(c);
  tua($('#x-ten'),c.title);$('#x-nghe').textContent=c.trade+', '+giay(c);$('#x-giup').textContent=c.help;
  $('#x-ghi').textContent=c.group==='goi'?P.KIT_NOTE:c.realPerson?P.REAL_NOTE:P.EXAMPLE;
  ghiNguon($('.nguon',dlg),c.source);$('#x-tep').href=c.videoURL;
  $('.xem').classList.toggle('ngang',c.wide);dlg.scrollTop=0;
  // Phim khung ngang chữ dày nên phụ đề tắt sẵn, người xem tự bật.
  player.replaceChildren(...(c.subs?[tao('track',{kind:'subtitles',srclang:'vi',label:'Tiếng Việt',src:'../anh/b-bs-s-'+id+'.vtt',default:!c.wide})]:[]));
  player.poster=c.posterURL;player.src=c.videoURL+(luc>1?'#t='+luc.toFixed(1):'');player.muted=false;player.setAttribute('aria-label',c.title);
  // Người xem vừa bấm nên phát luôn có tiếng; trình duyệt chặn thì phát không tiếng.
  player.play().catch(e=>{if(e.name==='NotAllowedError'){player.muted=true;player.play().catch(()=>{})}});
}
// Xem phim có phụ đề xong, Chrome tự bật luôn phụ đề cho phim sau. Phim khung ngang thì tắt lại cho khỏi đè chữ.
player.addEventListener('loadedmetadata',()=>{if($('.xem').classList.contains('ngang'))for(const t of player.textTracks)t.mode='disabled'});
$$('[data-d]',dlg).forEach(b=>b.onclick=()=>xem(ds[(so+ +b.dataset.d+ds.length)%ds.length].id));
$('.dong-o button').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()};
// Sự kiện đóng tới trễ một nhịp: nếu phim khác đã kịp mở thì đừng gỡ phim đó.
dlg.onclose=()=>{if(dlg.open)return;player.pause();player.removeAttribute('src');player.load();ve?.focus({preventScroll:true});nen()};

/* Menu */
const burger=$('.mo-menu'),nav=$('#links');
const menu=x=>{nav.classList.toggle('mo-ra',x);burger.setAttribute('aria-expanded',String(x));burger.setAttribute('aria-label',x?'Đóng danh mục':'Mở danh mục')};
burger.onclick=()=>menu(!nav.classList.contains('mo-ra'));
document.addEventListener('click',e=>{if(!e.target.closest('.mo-menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('mo-ra')){menu(false);burger.focus()}});

/* Cài đặt */
const commands={win:'winget install Python.Python.3.12\nwinget install Gyan.FFmpeg',mac:'brew install python ffmpeg',linux:'sudo apt install python3 python3-venv ffmpeg'};
$$('[data-os]').forEach(b=>b.onclick=()=>{
  $$('[data-os]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  const python=b.dataset.os==='win'?'python':'python3';
  $('#install').textContent=commands[b.dataset.os];$('#check').textContent=python+' --version';
  $('#pillow').textContent=python+' -m pip install pillow numpy\n'+python+' -m pip install faster-whisper vieneu playwright "tokenizers<1"';
  $('#draft').textContent=python+' scripts/kiem_may.py';
});
$$('[data-copy]').forEach(b=>{const label=b.textContent;b.onclick=async()=>{
  const el=$('#'+b.dataset.copy);
  try{await navigator.clipboard.writeText(el.textContent);b.textContent='Đã chép'}
  catch{const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Chọn Sao chép'}
  setTimeout(()=>b.textContent=label,2400);
}});

/* Link nhảy tới chỗ đang gập thì mở ra trước. Link cũ tới một nhóm phim thì lọc kệ đúng nhóm đó. */
function reveal(lucDau){
  let n;try{n=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return}
  if(!n)return;
  const nhom=n.closest('[data-loi]')?.dataset.loi;
  if(nhom){loc(nhom);n=doc.g}
  if(n.id==='video-mau'||n.id==='library')n=dienThoai.matches?doc.g:$('.tiem');
  if(n.matches('details'))n.open=true;
  for(let d=n.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
  n.scrollIntoView({behavior:lucDau===true?'instant':'auto'});
}
addEventListener('hashchange',reveal);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)reveal()});
/* Form báo tin. Nút ở bảng giá chọn sẵn mục tương ứng. */
const form=$('.wl-form'),send=$('.wl-gui',form),status=$('.wl-tb',form);
document.addEventListener('click',e=>{const a=e.target.closest('[data-chon]');if(a)$('input[value="'+a.dataset.chon+'"]',form).checked=true});
const live=location.protocol==='https:'&&['lynxai.vn','www.lynxai.vn'].includes(location.hostname)&&/^\/bo-skill-dung-video\/(?:index\.html)?$/.test(location.pathname);
const say=line=>{status.hidden=false;status.textContent=line};
if(!live){send.disabled=true;$('#reg-testing').hidden=false}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(!live)return;
  const email=form.elements.email.value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){say('Bạn nhập địa chỉ email hợp lệ nhé.');form.elements.email.focus();return}
  if(form.elements.website.value){say('Chưa gửi được. Bạn tải lại trang rồi thử lại nhé.');form.reset();return}
  send.disabled=true;say('Đang gửi…');
  const body=new URLSearchParams({email,interest:form.elements.interest.value,source_page:location.pathname,timestamp:new Date().toISOString()});
  const cat=new AbortController(),cho=setTimeout(()=>cat.abort(),25000);
  try{
    const r=await fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body,signal:cat.signal});
    const d=r.ok?await r.json().catch(()=>({})):{};
    if(!d||d.ok!==true||d.skipped){say(d&&d.error==='invalid_email'?'Máy chủ báo email chưa đúng, bạn xem lại giúp nhé.':'Máy chủ đang lỗi nên chưa ghi nhận được. Bạn thử lại sau ít phút nhé.');return}
    say(d.duplicate?'Email này đã đăng ký mục này từ trước rồi, nên lần này không có thư mới.':'Đã ghi nhận. Bạn kiểm tra hộp thư để nhận thông tin từ Lynx AI nhé.');form.reset();
  }catch{say('Chưa nhận được trả lời từ máy chủ nên chưa chắc đã ghi nhận. Bạn kiểm tra mạng rồi bấm gửi lại nhé.')}
  finally{clearTimeout(cho);send.disabled=false}
});

reveal(true);
// Ảnh và phông tới trễ có thể đẩy trang đi, nên tải xong thì canh lại một lần, trừ khi khách đã tự cuộn.
let daCuon=false;for(const t of['wheel','touchstart','keydown','pointerdown'])addEventListener(t,()=>daCuon=true,{once:true,passive:true});
addEventListener('load',()=>{if(location.hash&&!daCuon)reveal(true)});
// Link chia sẻ một phim: ?mau=<mã phim> mở thẳng khung xem của phim đó.
const asked=phim(new URLSearchParams(location.search).get('mau'));
if(asked)xem(asked.id,asked.group==='goi'?goi:asked.wide?nam:len);
})();
