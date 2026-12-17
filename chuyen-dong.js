// Chuyển động ở trang chủ, mỗi chỗ chạy đúng một lần: khối hiện dần khi cuộn tới, số đếm chạy, Lynx vẫy chào, cả nhóm cúi chào.
// Riêng Lynx dẫn đường thì đi theo khối đang xem và đổi dáng.
// Ảnh tĩnh luôn là mặc định. Clip chỉ là lớp phủ tải sau; tải hỏng, máy chặn phát hay không đọc được nền trong thì ảnh vẫn nguyên.
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  var kieu=document.createElement('link');
  kieu.rel='stylesheet';kieu.href='chuyen-dong.css';kieu.onload=chay;
  document.head.appendChild(kieu);

  function chay(){
    var $=function(s){return [].slice.call(document.querySelectorAll(s))};

    function khiThay(ds,tuyChon,lam){
      var io=new IntersectionObserver(function(es){var thu=0;es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);lam(e.target,thu++)}})},tuyChon);
      ds.forEach(function(el){io.observe(el)});
    }
    // Không khối nào bị giấu để chờ: khối nằm sẵn đủ chữ, tới sát mép dưới màn hình mới chạy hiện dần.
    // Khối đã lọt vào màn hình (lúc tệp này về, khi cuộn nhanh hoặc cuộn ngược lên) thì để yên, kẻo thứ đang đọc lại mờ đi rồi nhảy. Danh sách hiện cả khối, từng dòng đứng yên.
    var khoi=$('.len,.vao,.vao-kho h2,.vao-kho .mo-dau,.cua,.loi-tat,.duoc h2,.kenh-dau,.dang-sec h2,.moc,.dau-muc,.tin-lon,#tin .wrap>.tin-gon,.them,.kenh-kt,.rh-sec h2,.rh-sec .mo-dau,.rh-sec .wrap>.rh,.cg-sec h2,.cg-sec .mo-dau,.cg,.kt,.nhom-o');
    // Vị trí lúc đầu lấy từ lượt báo đầu tiên của bộ theo dõi, không hỏi thẳng trang, để máy yếu khỏi phải dàn lại cả trang ngay lúc này.
    var daBiet=new WeakSet();
    // Lướt nhanh (hơn khoảng một màn hình mỗi giây, hoặc bấm link nhảy xa) thì mọi khối hiện luôn, không thì người xem chỉ thấy màn trống.
    var yCu=scrollY,tCu=performance.now(),tocDo=0;
    addEventListener('scroll',function(){
      var y=scrollY,t=performance.now();
      tocDo=Math.abs(y-yCu)/Math.max(8,Math.min(50,t-tCu));yCu=y;tCu=t;
    },{passive:true});
    var ioKhoi=new IntersectionObserver(function(es){
      var thu=0;
      es.forEach(function(e){
        var el=e.target,tren=e.boundingClientRect.top;
        if(!daBiet.has(el)){daBiet.add(el);if(tren<innerHeight){ioKhoi.unobserve(el);return}}
        if(!e.isIntersecting)return;
        ioKhoi.unobserve(el);
        if(tren<innerHeight-8||(tocDo>1&&e.time-tCu<150)||Math.abs(scrollY-yCu)>200)return;
        el.style.setProperty('--cho',Math.min(thu++,5)*.08+'s');
        el.classList.add(el.matches('.vao')?'hien':'hien-khoi');
        if(el.matches('.so li'))demSo(el.querySelector('b'),50+(thu-1)*80);
      });
    },{rootMargin:'0px 0px 80px 0px'});
    khoi.forEach(function(el){ioKhoi.observe(el)});

    // Số thật nằm sẵn trong trang. Chạy từ 0 lên đúng số đó rồi trả lại nguyên chữ gốc; bề rộng giữ cố định suốt lúc chạy.
    function demSo(b,cho){
      var goc=b.textContent,so=+goc.replace(/\./g,''),t0;
      if(!/^\d[\d.]*$/.test(goc)||!so)return;
      b.style.minWidth=b.offsetWidth+'px';
      setTimeout(function(){b.textContent=goc;b.style.minWidth='';t0=-1},cho+1300);
      requestAnimationFrame(function chay(t){
        if(t0===-1)return;
        if(t0===undefined)t0=t+cho;
        var k=Math.min(1,Math.max(0,(t-t0)/1100));
        var chu=k===1?goc:Math.round(so*(1-Math.pow(1-k,3))).toLocaleString('vi-VN');
        if(b.textContent!==chu)b.textContent=chu;
        if(k<1)requestAnimationFrame(chay);
      });
    }

    var mang=navigator.connection;
    if(mang&&mang.saveData)return;

    // Safari phát được VP9 nhưng bỏ mất phần trong suốt: góc khung đầu không trong thì không dùng clip.
    function nenTrong(v){
      try{
        var c=document.createElement('canvas');c.width=c.height=4;
        var x=c.getContext('2d');x.drawImage(v,0,0,16,16,0,0,4,4);
        return x.getImageData(1,1,1,1).data[3]<20;
      }catch(e){return false}
    }

    // Phủ clip lên ảnh trong ô, chạy một lần khi ô nằm trong màn hình rồi gỡ clip, trả lại ảnh.
    function phat(o,nguon,trong,nguong){
      var v=document.createElement('video'),dau=false,xong=false;
      function go(){if(xong)return;xong=true;o.classList.remove('dang-phat');setTimeout(function(){v.remove()},200)}
      v.muted=true;v.playsInline=true;v.preload='auto';v.disablePictureInPicture=true;
      v.tabIndex=-1;v.setAttribute('aria-hidden','true');
      v.onerror=go;v.onended=go;
      v.oncanplaythrough=function(){
        if(dau||xong)return;dau=true;
        if(trong&&!nenTrong(v))return go();
        khiThay([o],{threshold:nguong},function(){
          // Thay ảnh ngay ở khung đầu, lúc clip còn cùng dáng với ảnh. Đợi timeupdate thì clip đã chạy tới 1/4 giây, nhìn như giật.
          var hien=function(){if(!xong)o.classList.add('dang-phat')};
          if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(hien);
          else v.ontimeupdate=function(){if(v.currentTime>0)hien()};
          var p=v.play();if(p)p.catch(go);
        });
      };
      v.src=nguon;(o.querySelector('.lop-clip')||o).appendChild(v);
      return go;
    }

    // Lynx vẫy chào một lần mỗi lượt ghé; quay lại từ kho thì thôi, tải lại trang thì vẫy lại.
    function chao(){
      var o=document.querySelector('.dau-anh'),loai=(performance.getEntriesByType('navigation')[0]||{}).type;
      if(!o||o.hasAttribute('data-lx-film'))return;
      try{
        if(loai!=='reload'&&sessionStorage.getItem('da-chao'))return;
        sessionStorage.setItem('da-chao','1');
      }catch(e){if(loai==='back_forward')return}
      var rong=matchMedia('(min-width:900px)');
      var go=phat(o,rong.matches?'anh/b-hero-nhip-vay.mp4':'anh/b-hero-doc-vay.mp4',false,.5);
      if(rong.addEventListener)rong.addEventListener('change',go);
    }
    // Tải trước các dáng mascot nhỏ (vài KB mỗi ảnh), để cuộn tới nơi là có ngay, không phải chữ ra trước rồi mascot mới hiện.
    function taiTruoc(){
        $('.cua .mc,.bang img,.loi-tat img,.kenh-dau img,.kenh img,.nhip-noi img').forEach(function(im){im.loading='eager'});
    }
    // Chờ trang yên hẳn hơn một giây mới tải clip, để clip không giành đường truyền với ảnh đầu trang.
    function hen(){setTimeout(function(){(window.requestIdleCallback||setTimeout)(function(){chao();taiTruoc()})},1200)}
    if(document.readyState==='complete')hen();else addEventListener('load',hen);

    khiThay(document.querySelectorAll('.nhom-o'),{rootMargin:'0px 0px 500px 0px'},function(o){
      phat(o,'anh/b-ca-nhom-cui-chao.webm',true,.7);
    });

  }
})();
