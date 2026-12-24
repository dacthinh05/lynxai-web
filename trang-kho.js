(function () {
  'use strict';
  var $ = function (q, o) { return (o || document).querySelector(q); };
  var $$ = function (q, o) { return Array.prototype.slice.call((o || document).querySelectorAll(q)); };

  var nut = $('.mo-menu'), nav = $('#links');
  if (nut) nut.addEventListener('click', function () { nut.setAttribute('aria-expanded', String(nav.classList.toggle('mo-ra'))); });

  // Ứng dụng Facebook, Zalo có trình duyệt riêng, bấm tải có khi không ra tệp.
  var nhac = $('.trong-ung-dung');
  if (nhac && /FBAN|FBAV|FB_IAB|Instagram|Zalo/i.test(navigator.userAgent)) {
    nhac.hidden = false;
    $('button', nhac).addEventListener('click', function () {
      var n = this, dia = location.origin + location.pathname;
      Promise.resolve().then(function () { return navigator.clipboard.writeText(dia); })
        .then(function () { n.textContent = 'Đã chép'; }, function () { n.textContent = dia; });
    });
  }

  // Mục lục tô đậm nhóm đang đọc.
  var nhom = $$('.nhom[id]'), muc = $$('.muc-luc a[href^="#"]');
  if (muc.length && window.IntersectionObserver) {
    var theo = new IntersectionObserver(function (ds) {
      ds.forEach(function (d) {
        if (d.isIntersecting) muc.forEach(function (a) {
          if (a.hash === '#' + d.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -75%' });
    nhom.forEach(function (n) { theo.observe(n); });
    muc[0].setAttribute('aria-current', 'true');
  }

  // Nhãn chạy ngang trên điện thoại: nhãn đang đọc luôn nằm trong tầm mắt.
  var hang = $('.muc-luc');
  if (hang && window.MutationObserver) new MutationObserver(function () {
    var a = $('[aria-current]', hang);
    if (a && hang.scrollWidth > hang.clientWidth + 1) hang.scrollTo({ left: a.offsetLeft - 60, behavior: 'smooth' });
  }).observe(hang, { subtree: true, attributeFilter: ['aria-current'] });

  // Tài liệu: bấm tờ giấy thì mở khung xem lớn, trong khung có nút tải. Không có JavaScript thì link mở thẳng tấm ảnh.
  var to = $$('a.to');
  if (to.length && window.HTMLDialogElement && HTMLDialogElement.prototype.showModal) {
    var hop = document.createElement('dialog'), ngoai = false;
    hop.className = 'khung-to';
    hop.setAttribute('aria-labelledby', 'ten-to');
    hop.innerHTML = '<div><h2 id="ten-to"></h2><button type="button" class="dong-to" aria-label="Đóng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18"/></svg></button></div><div class="cuon-to" tabindex="0" role="group" aria-label="Trang đầu của tệp"><img width="1280" height="1300" alt=""></div>';
    document.body.append(hop);
    var anh = $('img', hop), cho = $('.dong-to', hop);
    var ra = function (e) { var r = hop.getBoundingClientRect(); return e.target === hop && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };
    hop.addEventListener('pointerdown', function (e) { ngoai = ra(e); });
    hop.addEventListener('click', function (e) { if ((ngoai && ra(e)) || e.target.closest('.dong-to')) hop.close(); });
    hop.addEventListener('close', function () { anh.removeAttribute('src'); });
    to.forEach(function (a) {
      a.setAttribute('aria-haspopup', 'dialog');
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var li = a.closest('li'), cu = $('.tai', hop), tai = $('.tai', li).cloneNode(true), ten = $('h3', li).textContent;
        if (cu) cu.remove();
        cho.before(tai);
        $('#ten-to').textContent = ten;
        anh.src = a.href; anh.alt = 'Trang đầu của ' + ten;
        hop.showModal();
        $('.cuon-to', hop).scrollTop = 0;
      });
    });
  }

  // Bài viết: nhóm dài thì gập bớt, gõ tìm thì mở hết và lọc theo chữ.
  var o = $('#tim-bai');
  if (!o) return;
  var GON = 5, ketQua = $('.ket-qua');
  var gon = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/(\d)[.,](?=\d{3})/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var bo = nhom.map(function (n) {
    var bai = $$('.bai', n).map(function (b) { return { b: b, chu: gon(b.textContent + ' ' + $('h2', n).textContent) }; }), them = null;
    if (bai.length > GON + 1) {
      them = document.createElement('button');
      them.type = 'button'; them.className = 'them'; them.textContent = 'Xem hết ' + bai.length + ' bài';
      them.addEventListener('click', function () { them.remove(); them = r.them = null; ve(); bai[GON].b.querySelector('a').focus({ preventScroll: true }); });
      n.appendChild(them);
    }
    var r = { n: n, bai: bai, them: them };
    return r;
  });
  function ve() {
    var tu = gon(o.value).split(' ').filter(Boolean), tong = 0;
    bo.forEach(function (r) {
      var co = 0;
      r.bai.forEach(function (x, i) {
        var hop = tu.every(function (t) { return x.chu.indexOf(t) > -1; });
        if (hop) co++;
        x.b.hidden = !hop || (!tu.length && !!r.them && i >= GON);
      });
      if (r.them) r.them.hidden = !!tu.length;
      r.n.hidden = !co; tong += co;
    });
    ketQua.hidden = !tu.length;
    ketQua.textContent = tong ? 'Có ' + tong + ' bài khớp.' : 'Chưa có bài nào khớp. Thử gõ ngắn hơn, ví dụ: hóa đơn.';
  }
  o.addEventListener('input', ve);
  $('.tim').addEventListener('submit', function (e) { e.preventDefault(); o.blur(); });
  addEventListener('pageshow', ve);
  $('.tim').hidden = false;
  ve();
  // Link cũ dạng ?chon=chuyen-nghe vẫn tới đúng nhóm.
  var chon = document.getElementById(new URLSearchParams(location.search).get('chon') || '');
  if (chon && !location.hash) chon.scrollIntoView();
})();
