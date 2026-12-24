// Tìm, lọc, lưu, chia sẻ danh sách và hộp Cách dùng của Kho skill.
(function () {
  var goc = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var tatCa = function (q, o) { return [].slice.call((o || document).querySelectorAll(q)); };
  var form = $('loc'), ds = $('ds'), dem = $('dem'), rong = $('rong'), them = $('them'), moLoc = $('mo-loc'), khac = $('loc-khac');
  var theoViec = $('theo-viec'), tenDs = $('ten-ds'), luu = $('luu'), dsLuu = $('ds-luu'), xoa = tatCa('.xoa');
  var BUOC = +ds.dataset.buoc, MOC = Date.parse(ds.dataset.moc), hien = BUOC;
  var the = tatCa('li.the'), nha = new Map(), chu = new Map();
  // xem: '' là danh sách chính (theo nhóm hoặc phẳng), 'luu' là tab Đã lưu, 'chia' là danh sách mở từ link.
  var xem = '', chia = [], roiNha = false, choCuon = null, nutVuaBam = null, linkVuaMo = null;
  the.forEach(function (el) { nha.set(el, el.parentNode); });

  // ---- tìm và lọc

  // Bỏ dấu để gõ "tach nen anh" vẫn ra "tách nền ảnh".
  function chuan(s) {
    return s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function ten(el) { return el.querySelector('h3').textContent; }
  function ma(el) { return el.querySelector('.nl').dataset.m; }
  function chu1(el, q) { return chuan(tatCa(q, el).map(function (x) { return x.textContent; }).join(' ')); }
  // Khớp từ đầu chữ, để "anh" không ra "nhanh". Riêng tên và tác giả thì khớp cả giữa chữ vì tên repo hay viết liền.
  function coTu(el, t) {
    if (!chu.has(el)) {
      chu.set(el, [' ' + chu1(el, '.pl,.mt,dl>div:not(.moi)>dd,.phi>dt'), chu1(el, 'h3,.tg dd')]);
    }
    return chu.get(el)[0].indexOf(' ' + t) > -1 || chu.get(el)[1].indexOf(t) > -1;
  }
  function co(ds, v) { return (' ' + ds + ' ').indexOf(' ' + v + ' ') > -1; }

  var khopVoi = {
    'chu-de': function (d, v) { return co(d.c, v); },
    'danh-cho': function (d, v) { return co(d.d, v); },
    'ghi-chu': function (d, v) { return v !== '1' || d.ghi === '1'; },
    'giay-phep': function (d, v) { return d.g === v; },
    loai: function (d, v) { return d.l === v; },
    nhom: function (d, v) { return co(d.n, v); },
    sao: function (d, v) { return +d.s >= +v; },
    them: function (d, v) { return MOC - Date.parse(d.t) < +v * 864e5; }
  };
  var xep = {
    '': function (a, b) { return a.dataset.t === b.dataset.t ? b.dataset.s - a.dataset.s : a.dataset.t < b.dataset.t ? 1 : -1; },
    sao: function (a, b) { return b.dataset.s - a.dataset.s; },
    ten: function (a, b) { return ten(a).localeCompare(ten(b), 'vi', { sensitivity: 'base' }); }
  };

  function thamSo() {
    var p = new URLSearchParams();
    new FormData(form).forEach(function (v, k) { if (v.trim()) p.set(k, v.trim()); });
    return p;
  }
  function xoaLoc() {
    form.reset();
    tatCa('input[type=hidden]', form).forEach(function (o) { o.value = ''; });
    hien = BUOC;
  }
  function datO(k, v) {
    var o = form.elements.namedItem(k);
    if (!o) return;
    if (o instanceof RadioNodeList) {
      o.forEach(function (r) { if (r.value === v) r.checked = true; });
    } else if (o.type === 'hidden') {
      if (tatCa('[data-nhom],[data-tab]').some(function (a) { return a.dataset[k === 'nhom' ? 'nhom' : 'tab'] === v && v !== 'da-luu'; })) o.value = v;
    } else if (k === 'ghi-chu' && o.type === 'checkbox') {
      o.checked = v === o.value;
    } else if (o.type === 'search' || [].some.call(o.options || [], function (x) { return x.value === v; })) {
      o.value = v;
    }
  }

  // Thẻ chỉ có một bản trong trang, nên đổi chế độ xem là dời thẻ sang danh sách khác rồi trả về đúng chỗ cũ.
  function veNha() {
    if (!roiNha) return;
    the.forEach(function (el) { el.hidden = false; nha.get(el).append(el); });
    roiNha = false;
  }
  function loc(p) {
    var tu = chuan(p.get('tim') || '').split(' ').filter(Boolean);
    var thuTu = the.slice().sort(xep[p.get('sap-xep') || ''] || xep['']);
    ds.append.apply(ds, thuTu);
    roiNha = true;
    var khop = thuTu.filter(function (el) {
      for (var k in khopVoi) if (p.get(k) && !khopVoi[k](el.dataset, p.get(k))) return false;
      return tu.every(function (t) { return coTu(el, t); });
    });
    var ra = new Set(khop.slice(0, hien)), con = khop.length - ra.size;
    the.forEach(function (el) { el.hidden = !ra.has(el); });
    dem.textContent = khop.length ? dem.dataset.mau.replace('{hien}', ra.size).replace('{tong}', khop.length) : '';
    rong.hidden = khop.length > 0;
    them.hidden = !con;
    them.textContent = them.dataset.mau.replace('{so}', Math.min(con, BUOC));
    if (theoViec) {
      var nh = p.get('nhom') && $('n-' + p.get('nhom')), tab = p.get('loai') && document.querySelector('[data-tab="' + p.get('loai') + '"]');
      tenDs.textContent = nh ? nh.textContent : tab ? tab.firstChild.textContent.trim() : 'Kết quả';
    }
    return khop;
  }

  // Vẽ lại trang theo trạng thái hiện có. Trả các thẻ khớp khi đang ở danh sách phẳng.
  function ve() {
    var p = thamSo(), khop = null, dangLoc = 0, trongBang = 0;
    goc.dataset.xem = xem || (theoViec && p.toString() ? 'phang' : '');
    if (xem) veLuu();
    else if (theoViec && !p.toString()) veNha();
    else { veNha(); khop = loc(p); }
    p.forEach(function (v, k) {
      if (k === 'sap-xep' && !theoViec) return;
      dangLoc++;
      var o = document.querySelector('#bang-loc [name="' + k + '"]');
      if (o) trongBang++;
      if (o && khac && khac.contains(o)) khac.open = true;
    });
    if (!theoViec) xoa[0].hidden = !dangLoc;
    moLoc.querySelector('b').textContent = trongBang ? ' (' + trongBang + ')' : '';
    var tab = xem === 'luu' ? 'da-luu' : xem ? null : p.get('loai') || '';
    tatCa('.tab a').forEach(function (a) {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    tatCa('.muc-luc a').forEach(function (a) {
      if (!xem && a.dataset.nhom === p.get('nhom')) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    return khop;
  }
  function ghiUrl(themBuoc) {
    var p = xem === 'luu' ? 'xem=da-luu' : xem ? '' : thamSo().toString();
    var duoi = xem === 'chia' || (!themBuoc && location.hash.indexOf('#ds=')) ? location.hash : '';
    try {
      history[themBuoc ? 'pushState' : 'replaceState'](null, '', location.pathname + (p ? '?' + p : '') + duoi);
    } catch (loi) { /* khung xem thử có thể không cho đổi địa chỉ */ }
  }
  function doi() { xem = ''; hien = BUOC; ve(); ghiUrl(); }

  // Nạp trạng thái từ địa chỉ trang. Giá trị lạ thì bỏ qua.
  function docUrl() {
    var q = new URLSearchParams(location.search), laLink = !location.hash.indexOf('#ds=');
    xoaLoc();
    q.forEach(function (v, k) { datO(k, v); });
    chia = laLink ? hopLe(giaiMa(location.hash.slice(4)).split(',')) : [];
    xem = laLink ? 'chia' : q.get('xem') === 'da-luu' ? 'luu' : '';
    ve();
  }
  function giaiMa(s) { try { return decodeURIComponent(s); } catch (loi) { return s; } }

  // ---- danh sách đã lưu, dùng chung cho hai kho: {"v":1,"muc":["s.<mã skill>","r.<tên repo đủ>"]}, mục lưu sau đứng sau

  var KHOA = 'lynxai-luu', tam = [], chan = false, hong = false;
  var MA = /^(s\.[a-z0-9]+(-[a-z0-9]+)*|r\.[\w.-]+\/[\w.-]+)$/;
  function hopLe(v) {
    var da = {};
    return (Array.isArray(v) ? v : []).filter(function (m) {
      if (typeof m !== 'string' || m.length > 160 || !MA.test(m) || da[m.toLowerCase()]) return false;
      return (da[m.toLowerCase()] = true);
    }).slice(0, 500);
  }
  function docLuu() {
    var chuoi, v, muc;
    if (chan) return tam.slice();
    try { chuoi = localStorage.getItem(KHOA); } catch (loi) { chan = true; return tam.slice(); }
    if (chuoi === null) return [];
    try { v = JSON.parse(chuoi); } catch (loi) { hong = true; return []; }
    muc = v && v.muc;
    if (!Array.isArray(muc) || hopLe(muc).length !== muc.length) hong = true;
    return hopLe(muc);
  }
  function ghiLuu(v) {
    tam = v;
    hong = false;
    if (chan) return;
    try { localStorage.setItem(KHOA, JSON.stringify({ v: 1, muc: v })); } catch (loi) { chan = true; }
  }
  function viTri(v, m) { return v.map(function (x) { return x.toLowerCase(); }).indexOf(m.toLowerCase()); }

  // Mục của kho bên kia chỉ tải khi người xem có lưu hoặc mở link có mục bên đó. Mục đã gỡ khỏi kho thì không hiện.
  var DAY = luu.dataset.kho, o = {}, kia = null, dangTai = null, taiLoi = false;
  the.forEach(function (el) { o[ma(el).toLowerCase()] = el; });
  function cuaKia(m) { return m[0] !== DAY; }
  function tim(m) { return cuaKia(m) ? kia && kia[m.toLowerCase()] : o[m.toLowerCase()]; }
  function con(v) { return v.filter(function (m) { return tim(m) || (cuaKia(m) && !kia); }); }
  function taiKia() {
    if (kia || dangTai) return;
    var san = $('kho-kia');
    taiLoi = false;
    dangTai = (san ? Promise.resolve(JSON.parse(san.textContent)) : fetch(luu.dataset.kiaTep).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })).then(function (d) {
      var bang = {};
      (d.repo || d.muc).forEach(function (m) {
        var id = d.repo ? 'r.' + m.ten : 's.' + m.ma;
        if (MA.test(id) && !m.link.indexOf('https://')) bang[id.toLowerCase()] = theLa(id, m);
      });
      kia = bang;
    }).catch(function () { taiLoi = true; }).then(function () {
      dangTai = null;
      capLuu();
      if (xem) veLuu();
    });
  }
  function tao(the, lop, chu) {
    var x = document.createElement(the);
    if (lop) x.className = lop;
    if (chu) x.textContent = chu;
    return x;
  }
  // Thẻ của kho bên kia: dựng bằng textContent vì dữ liệu tải về chỉ là chữ.
  function theLa(id, m) {
    var repo = id[0] === 'r', li = tao('li', 'the la'), dau = tao('div', 'ten'), chan = tao('div', 'chan'), pl = tao('div', 'pl');
    var nut = tao('button', 'nl'), mo = tao('a', 'mo', 'Mở trang gốc'), xemKho = tao('a', 'mo-kho', repo ? 'Xem trong kho repo' : 'Xem cách dùng');
    var t = repo ? m.ten.split('/')[1] : m.ten, s = m.sao;
    nut.type = 'button';
    nut.dataset.m = id;
    nut.setAttribute('aria-label', 'Lưu ' + t);
    pl.append(tao('b', '', repo ? 'Repo' : m.loai.charAt(0).toUpperCase() + m.loai.slice(1)));
    if (s !== null) pl.append(' ★ ' + (s < 1000 ? s : (s < 9950 ? (s / 1000).toFixed(1).replace('.0', '').replace('.', ',') : Math.round(s / 1000)) + 'K'));
    xemKho.href = luu.dataset.kiaTrang + '?tim=' + encodeURIComponent(m.ten);
    mo.href = m.link;
    mo.target = '_blank';
    mo.rel = 'noopener noreferrer';
    dau.append(tao('h3', '', t), nut);
    chan.append(pl, xemKho, mo);
    li.append(dau, tao('p', 'mt', m.mo_ta), chan);
    return li;
  }

  function capLuu() {
    var v = docLuu(), da = new Set(v.map(function (m) { return m.toLowerCase(); }));
    document.querySelector('.tab [data-tab=da-luu] small').textContent = con(v).length;
    the.concat(kia ? Object.values(kia) : []).forEach(function (el) {
      el.querySelector('.nl').setAttribute('aria-pressed', String(da.has(ma(el).toLowerCase())));
    });
    if (v.some(cuaKia) && !kia && !taiLoi) taiKia();
  }
  function thieuTrong(v) {
    var cu = docLuu();
    return v.filter(function (m) { return viTri(cu, m) < 0; });
  }
  function veLuu() {
    var laChia = xem === 'chia', v = con(laChia ? chia : docLuu()), co = v.filter(tim), thieu = v.length - co.length, bao = '';
    if (thieu && !taiLoi) taiKia();
    if (!laChia) co.reverse();
    veNha();
    co = co.map(tim);
    co.forEach(function (el) { el.hidden = false; });
    roiNha = true;
    dsLuu.replaceChildren.apply(dsLuu, co);
    $('luu-ten').textContent = laChia ? 'Danh sách được gửi cho bạn' : 'Đã lưu';
    $('luu-mo').textContent = !laChia ? $('luu-mo').dataset.luu
      : v.length ? v.length + ' mục. Danh sách trên máy bạn vẫn giữ nguyên, bấm lưu thì mới thêm vào.'
        : 'Các mục trong link này không còn ở kho, hoặc link bị cắt mất một đoạn.';
    if (thieu) bao = taiLoi ? 'Chưa tải được ' + thieu + ' mục của kho bên kia.' : 'Đang tải ' + thieu + ' mục của kho bên kia.';
    else if (!laChia && chan) bao = 'Trình duyệt không cho lưu trên máy này, có thể do đang mở cửa sổ ẩn danh. Danh sách chỉ giữ tới khi bạn đóng trang, muốn giữ lâu thì sao chép link.';
    else if (!laChia && hong) bao = 'Danh sách cũ trên máy bị hỏng nên có mục không đọc được. Bạn cứ lưu lại như bình thường.';
    $('luu-bao').textContent = bao;
    $('luu-bao').hidden = !bao;
    if (thieu && taiLoi) {
      var lai = tao('button', 'nut-phu', 'Thử lại');
      lai.type = 'button';
      lai.addEventListener('click', function () { taiLoi = false; veLuu(); });
      $('luu-bao').append(lai);
    }
    var chuaCo = laChia ? thieuTrong(v) : [];
    $('luu-chep').hidden = $('luu-xoa').hidden = laChia || !v.length;
    $('luu-nhan').hidden = !laChia || !v.length;
    $('luu-nhan').disabled = !chuaCo.length;
    $('luu-nhan').textContent = !chuaCo.length ? 'Bạn đã lưu đủ các mục này' : chuaCo.length === v.length ? 'Lưu cả ' + v.length + ' mục vào máy này' : 'Lưu thêm ' + chuaCo.length + ' mục chưa có';
    $('luu-cua-toi').hidden = !laChia;
    $('luu-rong').hidden = laChia || v.length > 0;
    $('luu-link').hidden = laChia || !linkVuaMo || linkVuaMo !== taoLink();
  }
  function sauLuu() {
    capLuu();
    if (xem) veLuu();
  }
  function bamLuu(nut) {
    var m = nut.dataset.m, v = docLuu(), i = viTri(v, m), t = ten(nut.closest('li'));
    if (i < 0) {
      ghiLuu(v.concat(m));
      sauLuu();
      baoTin(chan ? 'Đã giữ ' + t + ' tới khi đóng trang. Trình duyệt không cho lưu trên máy này.' : 'Đã lưu ' + t + ' vào tab Đã lưu.');
      nut.focus({ preventScroll: true });
      return;
    }
    v.splice(i, 1);
    ghiLuu(v);
    sauLuu();
    baoTin('Đã bỏ lưu ' + t + '.', function () {
      var moi = docLuu();
      if (viTri(moi, m) < 0) moi.splice(i, 0, m);
      ghiLuu(moi);
      sauLuu();
      if (nut.isConnected) nut.focus({ preventScroll: true });
    });
    // Thẻ vừa biến mất khỏi danh sách thì đưa con trỏ tới nút hoàn tác, không để rơi về đầu trang.
    if (xem === 'luu') $('tb').querySelector('button').focus();
    else nut.focus({ preventScroll: true });
  }
  function taoLink() {
    return (luu.dataset.goc || location.href.split(/[?#]/)[0]) + '#ds=' + con(docLuu()).join(',');
  }

  // ---- thông báo và sao chép

  var hen = 0, hoanTac = null;
  function baoTin(chu, lui) {
    var tb = $('tb');
    tb.querySelector('span').textContent = chu;
    tb.querySelector('button').hidden = !lui;
    hoanTac = lui || null;
    tb.classList.add('hien');
    henTat();
  }
  function henTat() {
    var tb = $('tb');
    clearTimeout(hen);
    hen = setTimeout(function () {
      if (tb.matches(':hover') || tb.contains(document.activeElement)) henTat();
      else tb.classList.remove('hien');
    }, hoanTac ? 9000 : 4500);
  }
  $('tb').querySelector('button').addEventListener('click', function () {
    var f = hoanTac;
    if (xem) $('luu-ten').focus({ preventScroll: true });
    hoanTac = null;
    $('tb').classList.remove('hien');
    if (f) f();
  });
  function chep(chu, xong) {
    function cach2() {
      var x = tao('textarea'), truoc = document.activeElement, ok = false;
      x.value = chu;
      x.style.cssText = 'position:fixed;top:0;opacity:0';
      (truoc && truoc.closest('dialog[open]') || document.body).append(x);
      x.select();
      try { ok = document.execCommand('copy'); } catch (loi) { /* báo ở dưới */ }
      x.remove();
      if (truoc) truoc.focus({ preventScroll: true });
      xong(ok);
    }
    if (!navigator.clipboard) return cach2();
    navigator.clipboard.writeText(chu).then(function () { xong(true); }, cach2);
  }

  document.addEventListener('click', function (ev) {
    var nl = ev.target.closest('.nl'), nut = ev.target.closest('.chep'), a = ev.target.closest('a[data-tab],a[data-nhom]');
    if (nl) bamLuu(nl);
    if (nut) {
      var nguon = nut.previousElementSibling, hop = nut.closest('.skd[open]');
      chep(nguon.textContent, function (ok) {
        if (hop && !nut.isConnected) return;
        if (!ok) getSelection().selectAllChildren(nguon);
        nut.textContent = ok ? 'Đã chép' : 'Sao chép';
        var tin = ok ? 'Đã sao chép.' : 'Không tự sao chép được. Đoạn chữ đã được chọn, bạn có thể chép thủ công.';
        if (hop) {
          var status = hop.querySelector('.skd-status');
          status.textContent = tin;
          setTimeout(function () { if (nut.isConnected && status.textContent === tin) status.textContent = ''; }, 4200);
        } else baoTin(tin);
        setTimeout(function () { nut.textContent = 'Sao chép'; }, 2500);
      });
    }
    if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    if (a.dataset.nhom) {
      choCuon = a.getBoundingClientRect().top;
      nutVuaBam = a;
      xem = '';
      xoaLoc();
      datO('nhom', a.dataset.nhom);
    } else {
      var tab = a.dataset.tab, giu = xem || !tab || tab === 'da-luu' ? null : thamSo();
      xoaLoc();
      xem = tab === 'da-luu' ? 'luu' : '';
      // Đổi giữa Skill và Công cụ thì giữ từ khóa và bộ lọc đang chọn, chỉ bỏ nhóm.
      if (giu) giu.forEach(function (v, k) { if (k !== 'nhom') datO(k, v); });
      if (!xem && tab) datO('loai', tab);
    }
    ve();
    ghiUrl(true);
    if (a.dataset.nhom) {
      $('danh-sach').scrollIntoView();
      tenDs.focus({ preventScroll: true });
    } else if (!a.closest('.tab')) {
      (xem ? $('luu-ten') : document.querySelector('.tab a')).focus({ preventScroll: true });
      $('danh-sach').scrollIntoView();
    }
  });
  $('luu-chep').addEventListener('click', function () {
    var link = taoLink();
    linkVuaMo = link;
    $('o-link').value = link;
    $('thu-link').setAttribute('href', link.slice(link.indexOf('#')));
    $('luu-link').hidden = false;
    chep(link, function (ok) { baoTin(ok ? 'Đã sao chép link danh sách.' : 'Trình duyệt không cho sao chép, bạn chép link trong ô bên dưới.'); });
  });
  $('o-link').addEventListener('focus', function () { this.select(); });
  $('luu-xoa').addEventListener('click', function () {
    var cu = docLuu();
    ghiLuu([]);
    sauLuu();
    baoTin('Đã xóa ' + con(cu).length + ' mục.', function () {
      ghiLuu(hopLe(cu.concat(docLuu())));
      sauLuu();
    });
    $('tb').querySelector('button').focus();
  });
  $('luu-nhan').addEventListener('click', function () {
    var moi = thieuTrong(con(chia));
    ghiLuu(docLuu().concat(moi));
    sauLuu();
    baoTin('Đã lưu thêm ' + moi.length + ' mục.', function () {
      ghiLuu(docLuu().filter(function (m) { return viTri(moi, m) < 0; }));
      sauLuu();
    });
    $('luu-ten').focus({ preventScroll: true });
  });

  // ---- bộ lọc

  [].forEach.call(form.elements, function (x) {
    if (x.name && x.type !== 'hidden') x.addEventListener(x.type === 'search' ? 'input' : 'change', doi);
  });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    doi();
    $('danh-sach').scrollIntoView();
  });
  xoa.forEach(function (n) {
    n.addEventListener('click', function () {
      var nh = theoViec && thamSo().get('nhom');
      xoaLoc();
      ve();
      ghiUrl(!!theoViec);
      if (!nh) return $('tim').focus();
      // Quay lại từ "Xem cả" thì về đúng nhóm vừa rời, nút nằm đúng chỗ cũ trên màn hình.
      var nutNhom = nutVuaBam && nutVuaBam.dataset.nhom === nh ? nutVuaBam : document.querySelector('.xem-ca[data-nhom="' + nh + '"]');
      if (choCuon !== null) scrollBy({ top: nutNhom.getBoundingClientRect().top - choCuon, behavior: 'instant' });
      nutNhom.focus({ preventScroll: choCuon !== null });
    });
  });
  them.addEventListener('click', function () {
    var truoc = hien, moi;
    hien += BUOC;
    moi = ve()[truoc];
    if (moi) moi.querySelector('.nl').focus({ preventScroll: true });
  });
  function dongMo() { moLoc.setAttribute('aria-expanded', String(goc.classList.toggle('mo-ra'))); }
  moLoc.addEventListener('click', dongMo);
  // Điện thoại: chạm chọn chủ đề thì đóng bảng để thấy ngay kết quả. Phím mũi tên (detail 0) thì giữ bảng mở.
  $('bang-loc').addEventListener('click', function (ev) {
    if (ev.detail && ev.target.name === 'chu-de' && ev.target.type === 'radio' && moLoc.offsetParent) { dongMo(); moLoc.focus(); }
  });

  document.addEventListener('lynxai:skill-notes-updated', function () {
    if (!xem && form.elements.namedItem('ghi-chu').checked) ve();
  });
  addEventListener('popstate', docUrl);
  addEventListener('hashchange', function () { if (!location.hash.indexOf('#ds=')) docUrl(); });
  // Lưu ở thẻ khác, hoặc quay lại trang đang nằm trong bộ nhớ tạm của trình duyệt.
  addEventListener('storage', function (ev) { if (ev.key === KHOA || ev.key === null) sauLuu(); });
  addEventListener('pageshow', function (ev) { if (ev.persisted) sauLuu(); });

  docUrl();
  ghiUrl();
  capLuu();
  goc.classList.add('san-sang');

  // Hộp thoại dùng nội dung sẵn có. Bản gốc ở thẻ để tìm kiếm và làm phương án khi không có JS.
  function nangCapChiTiet() {
    if (!window.HTMLDialogElement || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
    var dialog = tao('dialog', 'skd');
    dialog.id = 'skill-detail-dialog';
    dialog.setAttribute('aria-labelledby', 'skd-title');
    dialog.innerHTML = '<div class="skd-head"><p class="skd-meta"><span class="skd-type"></span><span class="skd-kicker">Cách dùng</span></p><h2 id="skd-title"></h2><p class="skd-intro"></p><button type="button" class="skd-x" aria-label="Đóng chi tiết" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18"/></svg></button></div><div class="skd-main"></div><div class="skd-foot"><span class="skd-link"></span><p class="skd-status" role="status" aria-atomic="true"></p><button type="button" class="nut-phu skd-dong">Đóng</button></div>';
    document.body.append(dialog);
    var noi = dialog.querySelector('.skd-main'), link = dialog.querySelector('.skd-link');
    var tb = dialog.querySelector('.skd-status'), close = dialog.querySelector('.skd-x'), nguon = null, ngoai = false;
    function namNgoai(ev) {
      var r = dialog.getBoundingClientRect();
      return ev.target === dialog && (ev.clientX < r.left || ev.clientX >= r.right || ev.clientY < r.top || ev.clientY >= r.bottom);
    }
    dialog.addEventListener('pointerdown', function (ev) { ngoai = namNgoai(ev); });
    dialog.addEventListener('pointercancel', function () { ngoai = false; });
    dialog.addEventListener('click', function (ev) {
      if ((ngoai && namNgoai(ev)) || ev.target.closest('.skd-x,.skd-dong')) dialog.close();
      ngoai = false;
    });
    dialog.addEventListener('close', function () {
      goc.classList.remove('skd-open');
      var daMo = nguon;
      nguon = null;
      noi.replaceChildren();
      link.replaceChildren();
      tb.textContent = '';
      var troLai = daMo && daMo.isConnected && daMo.getClientRects().length ? daMo : (document.querySelector('.tab a[aria-current]') || $('tim'));
      if (troLai) troLai.focus({preventScroll:true});
    });
    // Trở lui trong trình duyệt trả lại trạng thái lọc như trước, không thêm mốc lịch sử khi mở.
    addEventListener('popstate', function () { if (dialog.open) dialog.close(); });
    the.forEach(function (el) {
      var details = el.querySelector('.chan details'), content = details && details.querySelector('.cd');
      if (!content) return;
      var nut = tao('button','skd-trigger','Cách dùng');
      nut.type = 'button';
      nut.setAttribute('aria-label', 'Cách dùng ' + ten(el));
      nut.setAttribute('aria-haspopup','dialog');
      nut.setAttribute('aria-controls',dialog.id);
      nut.insertAdjacentHTML('beforeend','<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4"/></svg>');
      function moHop(ev) {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        if (dialog.open) return;
        nguon = ev.currentTarget;
        var ban = content.cloneNode(true), mo = ban.querySelector('.mo');
        dialog.querySelector('#skd-title').textContent = ten(el);
        var loai = el.querySelector('.pl b');
        dialog.querySelector('.skd-type').textContent = loai ? loai.textContent : 'Kho Skill';
        dialog.querySelector('.skd-intro').textContent = (el.querySelector('.mt') || {textContent:''}).textContent;
        link.replaceChildren();
        if (mo) link.append(mo);
        noi.replaceChildren(ban);
        tb.textContent = '';
        goc.classList.add('skd-open');
        dialog.showModal();
        noi.scrollTop = 0;
        close.focus({preventScroll:true});
        // Lệnh dài cuộn ngang, chép nguyên văn; chỉ thêm điểm tab nếu có chữ vượt khung.
        function soatLenh() {
          if (!dialog.open || !ban.isConnected) return;
          tatCa('code', ban).forEach(function (code) {
            if (code.scrollWidth > code.clientWidth + 1) {
              code.tabIndex = 0;
              code.setAttribute('aria-label', 'Lệnh; có thể cuộn ngang');
            } else {
              code.removeAttribute('tabindex');
              code.removeAttribute('aria-label');
            }
          });
        }
        soatLenh();
      }
      nut.addEventListener('click', moHop);
      var tenMuc = el.querySelector('h3 a');
      if (tenMuc) {
        ['target', 'rel', 'aria-label'].forEach(function (t) { tenMuc.removeAttribute(t); });
        tenMuc.setAttribute('aria-haspopup', 'dialog');
        tatCa('.ma-nguon-icon', tenMuc).forEach(function (x) { x.remove(); });
        tenMuc.addEventListener('click', moHop);
      }
      details.before(nut);
      details.hidden = true;
    });
  }
  nangCapChiTiet();

})();
