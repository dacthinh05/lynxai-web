/* Phim tự phát ở tốc độ thật khi vào tầm nhìn. Cuộn chỉ đổi cảnh và đổi chữ. Mỗi cảnh là:
   <data-nguon>/<cảnh>-d.mp4 (máy tính), <cảnh>-m.mp4 (điện thoại) và ảnh khung đầu cùng tên đuôi .webp.
   <section data-phim data-nguon="media/" data-canh="den,khoi" data-lap="3,1"> … <canvas> … <article data-nhip> mỗi cảnh một nhịp.
   data-lap: hết phim thì quay về giây này, đoạn cuối phim đã trộn sẵn cho liền hình; để trống thì đứng ở khung cuối.
   Nút dừng, phát ở góc phải dưới khung phim; mẫu dời nút bằng --nut-phai, --nut-duoi. data-khung không được để aria-hidden.
   Xuất phim bằng nguon-anh/xuat-phim-tua.py (lệnh that).
   Thanh kéo và nút do khách bấm thì vẫn tua phim: PhimCuon.keo. Mẫu có cách chuyển cảnh riêng vẽ trên canvas (Gốm Mộc, Hạt Đậm) dùng lớp PhimCuon.Tua kèm điểm lặp: phim cũng tự phát.
   Tắt chuyển động hoặc tắt JavaScript: trang hiện ảnh tĩnh của từng cảnh, xem phim-tu-phat.css. */
(()=>{
 'use strict';
 const nho=matchMedia('(max-width:760px)'),tinh=matchMedia('(prefers-reduced-motion: reduce)');
 const kep=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

 /* Một cảnh tua được. Tải trọn tệp rồi mới gắn vào thẻ video, nên tua được tới mọi chỗ kể cả khi máy chủ
    không cho tải từng đoạn. Trong lúc chờ, hoặc khi tải hỏng, cảnh là ảnh khung đầu.
    Không đặt thẻ video lên trang: hai thẻ chồng mờ lên nhau lúc chuyển cảnh làm Chrome khựng khoảng 100 ms. */
 class Tua{
  constructor(goc,ten,xong,anh=ten,lap){const d=nho.matches?'-m':'-d';Object.assign(this,{lap,f:goc+ten+d,anh:goc+anh+d+'.webp',xong,cat:null,url:'',v:null,dau:null});}
  get du(){return this.v?.readyState>1;}
  nap(){
   if(this.cat)return;
   const cat=this.cat=new AbortController(),v=this.v=document.createElement('video'),dau=this.dau=new Image();
   v.muted=v.playsInline=true;v.preload='auto';v.onseeked=v.onloadeddata=dau.onload=this.xong;dau.src=this.anh;
   if(this.lap!==undefined){
    /* Mỗi khung phim mới gọi trang vẽ lại một lần. */
    const bao=()=>{if(this.v!==v)return;this.xong();v.requestVideoFrameCallback(bao);};
    if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(bao);else v.ontimeupdate=this.xong;
    v.onended=()=>{if(this.lap>=0){v.currentTime=this.lap;v.play().catch(()=>{});}};
    v.src=this.f+'.mp4';return;
   }
   fetch(this.f+'.mp4',{signal:cat.signal}).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{
    if(cat.signal.aborted)return;
    v.src=this.url=URL.createObjectURL(b);
    /* Safari trên iPhone chỉ giải mã khung đầu sau khi video được phát một nhịp. */
    v.play().then(()=>{v.pause();this.xong();},()=>{});
   }).catch(()=>{});
  }
  /* Cho cảnh có điểm lặp: tự phát hoặc dừng, thay vì tua. */
  phat(chay){
   const v=this.v;if(!v)return;
   if(!chay)v.pause();else if(v.paused&&!v.ended)v.play().catch(()=>{});
  }
  bo(){
   if(!this.cat)return;
   this.cat.abort();this.v.onseeked=this.v.onloadeddata=this.v.onended=null;this.v.pause();this.v.removeAttribute('src');this.v.load();
   if(this.url)URL.revokeObjectURL(this.url);
   this.cat=this.v=this.dau=null;this.url='';
  }
  /* Mỗi lúc chỉ một lệnh tua: tua xong mới nhắm tới chỗ mới nhất, nên kéo nhanh không dồn việc. */
  gan(t){
   const {v,dau}=this;
   if(!this.du)return dau?.naturalWidth?dau:null;
   if(this.lap!==undefined)return v;
   /* Nhắm vào giữa khung phim (phim để tua luôn xuất 24 hình/giây), nên kéo trong cùng một khung thì không tua lại. */
   const g=(Math.round(kep(t)*(Math.round(v.duration*24)-1))+.5)/24;
   if(!v.seeking&&Math.abs(g-v.currentTime)>.02)v.currentTime=g;
   return v;
  }
 }
 function co(cv,tran=2){
  const q=Math.min(devicePixelRatio||1,tran),w=Math.round(cv.clientWidth*q),h=Math.round(cv.clientHeight*q);
  if(w&&h&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;}
 }
 function phu(c,a,mo,neo){
  const W=c.canvas.width,H=c.canvas.height,aw=a.videoWidth||a.naturalWidth,ah=a.videoHeight||a.naturalHeight,k=Math.max(W/aw,H/ah),w=aw*k,h=ah*k;
  c.globalAlpha=mo;c.drawImage(a,(W-w)*neo[0],(H-h)*neo[1],w,h);
 }

 /* Một cảnh tự phát. Thẻ video nằm thẳng trên trang nên trình duyệt tự đưa khung lên màn hình, không phải chờ mã của trang. */
 class Canh{
  constructor(goc,ten,lap,neo){
   const v=this.v=document.createElement('video');
   Object.assign(this,{f:goc+ten+(nho.matches?'-m':'-d'),neo,san:null,dau:null});
   v.muted=v.playsInline=v.disablePictureInPicture=true;v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.style.objectPosition=neo.map(x=>x*100+'%').join(' ');
   v.onended=()=>{if(lap>=0){v.currentTime=lap;v.play().catch(()=>{});}};
  }
  nap(){
   if(this.san)return;
   const v=this.v,dau=this.dau=new Image();
   dau.src=v.poster=this.f+'.webp';v.preload='auto';v.src=this.f+'.mp4';
   this.san=Promise.race([dau.decode().catch(()=>new Promise(()=>{})),new Promise(r=>v.addEventListener('loadeddata',r,{once:true})),new Promise(r=>setTimeout(r,1500))]);
  }
  bo(){if(this.san){this.v.pause();this.v.removeAttribute('src');this.v.load();this.san=this.dau=null;}}
  /* Về đầu ngay lúc nghỉ, nên lần sau hiện lên là phát được liền. */
  nghi(){this.v.style.visibility='hidden';this.v.pause();if(this.v.currentTime)this.v.currentTime=0;}
 }

 function gan(goc){
  const cv=goc.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),nhip=[...goc.querySelectorAll('[data-nhip]')];
  /* Khi khung hẹp hơn phim, data-neo trên từng nhịp cho biết giữ phần nào của cảnh đó. */
  const neo=nhip.map(x=>(x.dataset.neo||'.5,.5').split(',').map(Number)),lap=(goc.dataset.lap||'').split(',').map(x=>x?+x:-1);
  let raf=0,dang=-1,canh=[],thay=false,tay=false,noi=false,mo=null,di='';
  const goi=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(ve);};
  const chay=()=>{const v=canh[dang]?.v;if(!v)return;if(thay&&!tay&&!tinh.matches&&!document.hidden){if(!v.ended)v.play().catch(()=>{});}else v.pause();};
  function dung(){
   canh.forEach(x=>{x.bo();x.v.remove();});dang=-1;
   canh=goc.dataset.canh.split(',').map((x,i)=>new Canh(goc.dataset.nguon,x,lap[i]??-1,neo[i]));
   cv.before(...canh.map(x=>x.v));do_();goi();
  }
  /* Đoạn chữ nằm nối nhau trên trang (Chảo Lửa màn rộng) thì cảnh đi theo đoạn đang ở giữa màn hình. */
  function do_(){noi=nhip.length>1&&nhip[1].getBoundingClientRect().top-nhip[0].getBoundingClientRect().top>innerHeight*.3;}
  function doi(j){
   const cu=canh[dang],moi=canh[j];dang=j;moi.nap();
   if(cu){
    /* Khung cuối của cảnh cũ nằm lại trên canvas rồi mờ dần, cảnh mới phát ngay bên dưới. Nhờ vậy mỗi lúc chỉ một video hiện:
       hai thẻ video chồng mờ lên nhau từng làm Chrome khựng khoảng 100 ms. */
    const a=cu.v.readyState>1?cu.v:cu.dau?.naturalWidth?cu.dau:null;
    mo?.cancel();
    if(a){
     co(cv);phu(c,a,1,cu.neo);
     const m=mo=cv.animate([{opacity:1},{opacity:0}],{duration:450,easing:'ease-in-out',fill:'backwards'});
     m.pause();moi.san.then(()=>{if(mo===m)m.play();});
    }
    cu.nghi();
   }
   moi.v.style.visibility='visible';chay();
   nhip.forEach((x,m)=>x.classList.toggle('on',m===j));goc.dataset.dang=j;
  }
  function ve(){
   raf=0;
   goc.classList.toggle('tinh',tinh.matches);
   if(tinh.matches){chay();return;}
   const r=goc.getBoundingClientRect(),n=canh.length;
   if(r.top>innerHeight*1.5||r.bottom<-innerHeight*1.5)return;
   const p=kep(-r.top/Math.max(1,r.height-innerHeight));
   let j=Math.min(n-1,Math.floor(p*n));
   if(noi){const xa=nhip.map(x=>{const b=x.getBoundingClientRect();return Math.abs(b.top+b.bottom-innerHeight);});j=xa.indexOf(Math.min(...xa));}
   if(j!==dang)doi(j);
   /* Cảnh kế chỉ tải khi khách đã bắt đầu cuộn. */
   canh.forEach((x,m)=>{if(Math.abs(m-j)>1)x.bo();else if(p>0&&m===j+1)x.nap();});
   const s=p.toFixed(4);if(s!==di)goc.style.setProperty('--di',di=s);
  }
  /* Nút dừng, phát. Khách đã bấm dừng thì cuộn qua lại hay đổi cảnh phim vẫn đứng, tới khi khách bấm phát. */
  const nut=document.createElement('button');nut.type='button';nut.className='nut-phim';
  const veNut=()=>{
   nut.setAttribute('aria-label',nut.title=tay?'Phát phim':'Dừng phim');
   nut.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="'+(tay?'M8 5.5v13l10.5-6.5z':'M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z')+'"/></svg>';
  };
  nut.addEventListener('click',()=>{tay=!tay;veNut();chay();});veNut();
  (goc.querySelector('[data-khung]')||goc).append(nut);
  dung();
  new IntersectionObserver(e=>{thay=e[e.length-1].isIntersecting;chay();}).observe(goc.querySelector('[data-khung]')||cv);
  /* Tab tới nút của một đoạn chưa hiện: cuộn tới giữa đoạn đó để nút hiện ra. */
  goc.addEventListener('focusin',e=>{
   const j=nhip.indexOf(e.target.closest('[data-nhip]'));
   if(j<0||j===dang||noi||tinh.matches)return;
   scrollTo({top:goc.getBoundingClientRect().top+scrollY+(goc.offsetHeight-innerHeight)*(j+.5)/canh.length,behavior:'instant'});
  });
  for(const e of['scroll','resize','pageshow'])addEventListener(e,goi,{passive:true});
  addEventListener('resize',do_,{passive:true});
  document.addEventListener('visibilitychange',()=>{chay();goi();});nho.addEventListener('change',dung);tinh.addEventListener('change',()=>{goi();chay();});
 }

 /* Một cảnh điều khiển bằng thanh kéo: PhimCuon.keo(canvas, 'media/', 'can', neo, 'den') trả về hàm nhận 0..1. Tham số cuối: ảnh khung đầu, khi khác tên phim. */
 function keo(cv,nguon,ten,neo=[.5,.5],anh=ten){
  const c=cv.getContext('2d',{alpha:false});let t=0,raf=0,x=null;
  const ve=()=>{raf=0;co(cv);const a=x.gan(t);if(a){phu(c,a,1,neo);cv.classList.add('co');}},goi=()=>{if(!raf)raf=requestAnimationFrame(ve);};
  const dung=()=>{x?.bo();x=new Tua(nguon,ten,goi,anh);if(gan1)x.nap();};let gan1=false;
  new IntersectionObserver((e,o)=>{if(e.some(v=>v.isIntersecting)){gan1=true;x.nap();o.disconnect();}},{rootMargin:'60%'}).observe(cv);
  dung();addEventListener('resize',goi,{passive:true});nho.addEventListener('change',dung);
  return v=>{t=v;goi();};
 }
 window.PhimCuon={keo,Tua};
 document.documentElement.classList.add('co-js');
 document.querySelectorAll('[data-phim]').forEach(gan);
})();
