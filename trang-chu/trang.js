/* Trang chủ là một cái tiệm kẹt cửa. Cả trang chỉ có một động tác: kéo cửa.
   Thứ tự trong tệp: đồ dùng chung, phim tự chạy, cửa cuốn màn đầu, Nhịp, dãy phố phim mẫu, cửa sắt web mẫu, menu. */
(() => {
  'use strict';
  const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
  const goc = document.documentElement;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x)), nua = () => Math.random() * 2 - 1;
  const nguyen = tran => Math.min(window.devicePixelRatio || 1, tran);
  /* Một đơn vị --d trong trang.css: màn rộng thì mọi thứ lớn dần, nên số px trong mã cũng nhân theo. */
  const donVi = () => kep(innerWidth * .00052, 1, 2);
  const VL = window.VatLieu, mau = VL.mau;

  /* ---------- nhịp chung: một vòng khung hình cho cả trang, không có việc thì nghỉ ---------- */
  const viec = new Set(); let vong = 0, truoc = 0;
  function chay(f) { viec.add(f); if (!vong) { truoc = performance.now(); vong = requestAnimationFrame(nhipChung); } }
  function nhipChung(t) {
    const dt = kep((t - truoc) / 1000, .001, .05); truoc = t;
    for (const f of [...viec]) if (f(dt, t / 1000) === false) viec.delete(f);
    vong = viec.size ? requestAnimationFrame(nhipChung) : 0;
  }

  /* ---------- dừng chuyển động ---------- */
  const itDong = matchMedia('(prefers-reduced-motion: reduce)'), nutDung = $$('.nut-dung');
  let dung = itDong.matches; const khiDoiDung = [];
  function datDung(x) {
    dung = x; goc.classList.toggle('dung-yen', x);
    nutDung.forEach(n => { $('span', n).textContent = x ? 'Chạy lại' : 'Dừng chuyển động'; });
    khiDoiDung.forEach(f => f(x));
  }
  nutDung.forEach(n => n.addEventListener('click', () => datDung(!dung)));
  itDong.addEventListener('change', e => datDung(e.matches));

  /* ---------- phim: vào tầm nhìn thì chạy, ra thì dừng, lúc chưa tải thì còn ảnh chờ ---------- */
  const phim = new Map();
  function soat(v) {
    const p = phim.get(v); if (!p) return;
    if (p.thay && p.mo && !dung && !document.hidden) {
      if (!v.getAttribute('src')) v.src = v.dataset.src;
      const h = v.play(); if (h) h.catch(() => {});
    } else if (!v.paused) v.pause();
  }
  const ioPhim = new IntersectionObserver(ds => ds.forEach(e => { phim.get(e.target).thay = e.isIntersecting; soat(e.target); }), { threshold: .15 });
  function giuPhim(v, mo = true) {
    phim.set(v, { thay: false, mo });
    v.addEventListener('playing', () => v.classList.add('chay'));
    ioPhim.observe(v);
  }
  const moPhim = (v, x) => { phim.get(v).mo = x; soat(v); };
  document.addEventListener('visibilitychange', () => phim.forEach((_, v) => soat(v)));
  khiDoiDung.push(() => phim.forEach((_, v) => soat(v)));

  /* ---------- thợ sơn: vẽ tường, sàn, thềm một lần rồi chép ra canvas thường ---------- */
  let tho = null;
  try { tho = VL.tao(); } catch (e) { tho = null; }
  function son(cv, ten, w, h, gt, tran = 2, kem) {
    if (!tho || w < 2 || h < 2) return false;
    const d = nguyen(tran), k = donVi();          // w, h là cỡ thật; số trong gt tính theo đơn vị
    tho.ve(ten, w / k, h / k, d * k, gt);
    cv.width = tho.canvas.width; cv.height = tho.canvas.height;
    cv.getContext('2d').drawImage(tho.canvas, 0, 0);
    cv.classList.add('co');
    if (kem) kem.classList.add('co-nen');
    return true;
  }
  const DO = mau('#d3321f'), KEM = mau('#fff0d4'), SAM = mau('#5c0f0d');

  /* Kẻ chữ lên tấm cửa: kênh đỏ là mặt chữ, kênh lục là cạnh chữ đổ xuống phải. */
  function keChu(W, H, D, dong) {
    const c = document.createElement('canvas'); c.width = Math.round(W * D); c.height = Math.round(H * D);
    const x = c.getContext('2d'); x.scale(D, D); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for (const { chu, y, co, khoi } of dong) {
      x.font = `900 ${co}px Phudu, "Arial Black", sans-serif`;
      x.fillStyle = '#0f0'; for (let s = .5; s <= khoi; s += .5) x.fillText(chu, W / 2 + s, y + s);
      x.fillStyle = '#f00'; x.fillText(chu, W / 2, y);
    }
    return c;
  }
  const thuoc = document.createElement('canvas').getContext('2d');
  const rongChu = t => { thuoc.font = '900 100px Phudu, "Arial Black", sans-serif'; return thuoc.measureText(t).width / 100; };

  /* ---------- lời của Nhịp ---------- */
  const LOI = (() => {
    const el = $('.loi'), chu = $('span', el); let hen = 0;
    return {
      noi(t, vi, giay, roi) {
        clearTimeout(hen); chu.textContent = t; el.dataset.vi = vi;
        el.classList.remove('hien'); void el.offsetWidth; el.classList.add('hien');
        if (giay) hen = setTimeout(() => roi ? roi() : el.classList.remove('hien'), giay * 1000);
      },
      im() { clearTimeout(hen); el.classList.remove('hien'); }
    };
  })();

  /* ---------- cửa cuốn màn đầu ---------- */
  const mat = $('#mat-tien'), tiem = $('.tiem'), hopCua = $('.hop-cua');
  let thayTiem = true; const phimTiem = $$('.khung video');
  const CUA = (() => {
    const rem = $('.rem'), cv = $('.cua'), tam = $('#tam'), tay = $('.tay'), the = $('.the-keo'), nhan = $('b', the), toi = $('.toi'), hat = $('.hat-sang'), long = $('#long');
    const noiMo = () => c.W < 900 ? 'tren' : 'ben';      // cửa mở rồi thì lời nằm trên đầu Nhịp hay bên cạnh
    const N = 64, g = new Float32Array(N), gv = new Float32Array(N), lac = new Float32Array(N), lv = new Float32Array(N);
    const c = { W: 0, H: 0, S: 24, RAY: 30, L0: 0, Lx: 1, L: 0, v: 0, tt: 'ket', U: 1, san: 0 };      // U: một đơn vị dài của Nhịp ra mấy px, san: mặt sàn cách đáy mấy px
    const NG = () => 40 * donVi();                       // kéo quá chừng này px thì cửa bung khỏi chỗ kẹt
    let luc = 'yen', dich = 0, san = 0, xong = null, keo = null, may = null, ao = null, D = 1, tranD = 2, cham = 0, ban = true, the_ = 0, theV = 0, dem = 0, choMo = true, tDen = -1;
    const tro = { x: 0, y: 0, sang: 0, dich: 0 };

    const p = () => kep((c.L - c.L0) / (c.Lx - c.L0), 0, 1);
    /* Đèn dưới biển: chưa bật thì tối, bật thì chớp hai cái rồi sáng hẳn. */
    const den = t => t < 0 ? .12 : t < .05 ? .15 : t < .12 ? 1 : t < .26 ? .3 : t < .33 ? 1 : t < .42 ? .55 : 1;

    function do_() {
      const r = rem.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
      const cu = p(), doi = Math.abs(r.width - c.W) > .5 || Math.abs(r.height - c.H) > .5;
      c.W = r.width; c.H = r.height;
      const hep = c.W < 560;
      const k = donVi();
      c.S = hep ? 19 : kep(c.H / 25, 22 * k, 34 * k); c.RAY = (hep ? 24 : 30) * k;
      c.san = .034 * c.H;
      // cửa kẹt đúng ngang đầu Nhịp đang khom: khe cao 2,3 lần bán kính thân, mà Nhịp đứng thẳng cao 3,2 lần
      c.L0 = Math.min(kep(c.H * (hep ? .29 : .355), 104 * k, 270 * k), c.san + ROI.cao() * 2.3 / 3.2); c.U = (c.L0 - c.san) / 2.3; c.Lx = c.H - c.RAY - 8 * k;
      if (luc === 'yen' || luc === 'keo') c.L = c.tt === 'dong' ? 0 : choMo && !dung ? c.L0 * .5 : c.L0 + cu * (c.Lx - c.L0);
      if (doi) { nuong(); ROI.canh(); }
      ban = true; thuc();
    }

    /* Chọn cách ngắt dòng cho chữ to nhất mà vẫn lọt phần cửa đang thấy. */
    function dongChu() {
      const lua = [['AI LÀM ĐƯỢC GÌ,', 'VÀO ĐÂY XEM THỬ'], ['AI LÀM ĐƯỢC GÌ,', 'VÀO ĐÂY', 'XEM THỬ'], ['AI LÀM', 'ĐƯỢC GÌ,', 'VÀO ĐÂY', 'XEM THỬ']];
      const k = donVi(), tren = c.L0 + 22 * k, duoi = c.H - c.RAY - 9 * k, cao = duoi - tren; let hay = null;
      for (const d of lua) {
        const co = Math.min(c.W * .915 / Math.max(...d.map(rongChu)), cao / (1.14 + .935 * (d.length - 1)));
        if (!hay || co > hay.co) hay = { d, co };
      }
      const { d, co } = hay, khoiCao = co * (1.14 + .935 * (d.length - 1)), y0 = tren + (cao - khoiCao) / 2 + co * .95, khoi = kep(co * .042, 2.5 * k, 7 * k);
      const ds = d.map((chu, i) => ({ chu, co, y: y0 + i * co * .935, khoi }));
      // hai câu này chỉ thấy khi khách kéo cửa xuống hết
      const nghi = c.W < 560 ? ['NGHỈ TRƯA,', 'LÁT MỞ LẠI'] : ['NGHỈ TRƯA, LÁT MỞ LẠI'];
      const cn = Math.min(c.W * .74 / Math.max(...nghi.map(rongChu)), (c.L0 - 30 * k) / (nghi.length * 1.0 + .3));
      nghi.forEach((chu, i) => ds.push({ chu, co: cn, y: 28 * k + (c.L0 - 28 * k - cn * nghi.length) / 2 + cn * (.86 + i * .98), khoi: khoi * .6 }));
      return ds;
    }
    function nuong() {
      if (!may || may.gl.isContextLost()) return;
      D = nguyen(tranD);
      const net = may.net(keChu(c.W, c.H, D, dongChu()));
      ao = may.sonSan(c.W, c.H, D, { uNet: net, uH: c.H, uS: c.S, uRay: c.RAY, uSon: DO, uChu: KEM, uBong: SAM, uCu: .55 }, ao);
      may.gl.deleteTexture(net);
    }

    function ve() {
      const m = p(), he = kep(c.L / c.L0, 0, 1);
      if (may && ao) may.ve('cua', c.W, c.H, D, { uH: c.H, uL: c.L, uS: c.S, uRay: c.RAY, uG: g, uLac: lac, uTro: [tro.x, tro.y, tro.sang], uDen: den(tDen), uNgay: .6 + .4 * m, uTrong: .12 + .88 * he, uCu: .55, uAo: ao.t });
      tam.style.transform = `translate3d(0,${(-c.L).toFixed(2)}px,0)`;
      the.style.transform = `rotate(${the_.toFixed(2)}deg)`;
      toi.style.opacity = ((1 - m) * .46 + (1 - he) * .42).toFixed(3);
      hat.style.opacity = (he * (.35 + .45 * m)).toFixed(3);
      mat.style.setProperty('--day', (c.H - c.L).toFixed(0) + 'px');
      ban = false;
    }

    /* Cú dập: nan rung từ thanh đáy lên, thẻ lắc, chao đèn lắc theo. */
    function dap(v) {
      const m = kep(v / 1100, .12, 1.4);
      for (let i = 0; i < N; i++) { const t = Math.exp(-i * .07); gv[i] += nua() * 24 * m * t; lv[i] += nua() * 150 * m * t; }
      theV += nua() * 260 * m;
      if (m > .3) { hopCua.classList.remove('rung'); void hopCua.offsetWidth; hopCua.classList.add('rung'); }
    }

    function dichKeo() {
      const du = keo.y0 - keo.y;
      if (keo.thoat) return keo.L + du;
      if (du > NG()) { keo.thoat = true; dap(700); LOI.noi('Lên, lên nữa…', 'duoi'); return keo.L + du; }
      return keo.L + (du > 0 ? du * .24 + Math.sin(performance.now() * .09) * du * .035 : du);
    }

    function buoc(h) {
      let a = 0;
      if (luc === 'keo') a = 520 * (dichKeo() - c.L) - 40 * c.v;
      else if (luc === 'mo') a = 60 * (c.Lx + 12 - c.L) - 8.5 * c.v;
      else if (luc === 'roi') a = -2700 * donVi();
      else if (luc === 'nang') a = 130 * (dich - c.L) - 15 * c.v;
      if (luc !== 'yen') {
        c.v += a * h; c.L += c.v * h;
        if (c.L >= c.Lx) {
          c.L = c.Lx;
          if (c.v > 90) { dap(c.v * .8); c.v *= -.3; } else { c.v = 0; if (luc === 'mo') toi_(); }
        }
        const day = luc === 'roi' ? san : 0;
        if (c.L <= day && c.v <= 0) {
          c.L = day;
          if (c.v < -130) { dap(-c.v); c.v *= luc === 'roi' && san > 1 ? 0 : -.27; } else { c.v = 0; if (luc === 'roi') toi_(); }
        }
        if (luc === 'nang' && Math.abs(c.v) < 6 && Math.abs(dich - c.L) < .8) { c.L = dich; c.v = 0; luc = 'yen'; const f = xong; xong = null; if (f) f(); }
      }
      // từng nan là một con lắc nhỏ, nan này kéo nan kia
      let song = false; const rung = Math.abs(c.v) * h * .011;
      for (let i = 0; i < N; i++) {
        const tr = g[i ? i - 1 : 0], sa = g[i < N - 1 ? i + 1 : i];
        gv[i] += (-900 * g[i] - 7.5 * gv[i] + 820 * (tr + sa - 2 * g[i])) * h + nua() * rung * 60;
        lv[i] += (-2400 * lac[i] - 15 * lv[i]) * h;
        if (Math.abs(gv[i]) > .06 || Math.abs(g[i]) > .003 || Math.abs(lv[i]) > 1.5) song = true;
      }
      for (let i = 0; i < N; i++) { g[i] = kep(g[i] + gv[i] * h, -.85, .85); lac[i] = kep(lac[i] + lv[i] * h, -3.2, 3.2); }
      theV += (-88 * the_ - 2.6 * theV) * h - a * h * .012; the_ = kep(the_ + theV * h, -34, 34);
      if (Math.abs(the_) > .05 || Math.abs(theV) > .6) song = true;
      return song || luc !== 'yen';
    }
    function khung(dt) {
      const n = Math.ceil(dt / .0042), h = dt / n; let song = false;
      for (let k = 0; k < n; k++) song = buoc(h) || song;
      // máy vẽ không kịp thì hạ độ mịn một lần
      if (luc !== 'yen') { cham += (dt - cham) * .06; if (cham > .03 && D > 1.05) { tranD = 1; cham = 0; nuong(); } }
      if (tDen >= 0 && tDen < .5) { tDen += dt; song = true; }
      const ds = (tro.dich - tro.sang) * Math.min(1, dt * 9); tro.sang += ds;
      if (Math.abs(ds) > .002) song = true; else if (!tro.dich) tro.sang = 0;
      if (!song) { g.fill(0); gv.fill(0); lac.fill(0); lv.fill(0); the_ = theV = 0; }
      if (song || ban) ve();
      return song && thayTiem;
    }
    const thuc = () => chay(khung);
    Object.defineProperty(c, 'yen', { get: () => luc === 'yen' && !keo });      // không ai kéo, cửa không tự chạy

    function dat(tt) {
      const cu = c.tt; c.tt = tt; mat.dataset.cua = tt; if (tt === 'mo') phimTiem.forEach(v => moPhim(v, true));
      const mo = tt === 'mo' || (tt === 'giua' && c.L > c.L0 + 4);
      tay.setAttribute('aria-expanded', String(mo)); nhan.textContent = tt === 'mo' ? 'Kéo xuống' : 'Kéo lên';
      tay.setAttribute('aria-label', tt === 'mo' ? 'Kéo xuống, đóng cửa tiệm' : 'Kéo lên, mở cửa tiệm');
      return cu;
    }
    /* Cửa vừa tới nơi: lên hết, rớt lại chỗ kẹt, hay đóng kín. */
    function toi_() {
      const l = luc; luc = 'yen';
      if (l === 'mo') {
        if (dat('mo') !== 'mo') { mat.classList.remove('vua-mo'); void mat.offsetWidth; mat.classList.add('vua-mo'); }
        LOI.noi('Lên rồi! Mời bạn vào xem.', noiMo(), 5); ROI.vay();
      } else if (san > 1) {
        dat('ket'); LOI.noi('Ui, nặng quá!', 'duoi', 2.6, keuCuu); ROI.sup();
      } else {
        dat('dong'); LOI.noi('Ủa, ai tắt đèn vậy?', 'cua');
        clearTimeout(dem); dem = setTimeout(doi, 1700);
      }
    }
    /* Nhịp ở trong đội cửa lên lại tới chỗ kẹt. */
    function doi() {
      if (c.tt !== 'dong' || keo) return;
      nangToi(c.L0 * .55, () => nangToi(c.L0, () => { dap(420); dat('ket'); keuCuu(); }));
    }
    const keuCuu = () => { if (c.tt === 'ket') LOI.noi(c.W < 560 ? 'Cửa kẹt rồi, kéo giùm mình!' : 'Cửa kẹt rồi, kéo lên giùm mình với!', 'duoi'); };
    function nangToi(y, f) { luc = 'nang'; dich = y; xong = f || null; thuc(); }
    /* Nhịp đang đội cửa: người ở đâu thì mép cửa ở đó, sụp mạnh thì cả tấm cửa rung. */
    function theo(L, dt, rung) {
      if (c.tt !== 'ket' || luc !== 'yen' || keo || !c.H) return;
      const v = (L - c.L) / dt, dv = v - c.v; c.L = L; c.v = v; ban = true;
      if (dv > 260 * donVi() && v > -60) dap(dv * .9);
      if (rung) for (let i = 0; i < 9; i++) { gv[i] += nua() * 3.4 * rung * Math.exp(-i * .3); lv[i] += nua() * 26 * rung * Math.exp(-i * .3); }
      theV += kep(-dv * .02, -9, 9); thuc();
    }
    function thoiDau() { clearTimeout(dem); xong = null; choMo = false; }
    /* Khách chạm Nhịp lúc cửa kẹt: Nhịp tự đội thử một cái, cửa nhích lên rồi rớt lại. */
    function doiThu() {
      if (c.tt !== 'ket' || luc !== 'yen' || keo || dung) return keuCuu();
      LOI.noi('Hây da…', 'duoi', 3.4, keuCuu); ROI.gong();
    }

    function mo() {
      thoiDau();
      if (c.tt === 'mo' && luc === 'yen') return;
      if (dung) { c.L = c.Lx; c.v = 0; luc = 'yen'; dat('mo'); LOI.noi('Lên rồi! Mời bạn vào xem.', noiMo(), 5); ban = true; ve(); ROI.tinh(); return; }
      if (c.tt === 'ket') { dap(650); }
      luc = 'mo'; LOI.noi('Lên, lên nữa…', 'duoi'); thuc();
    }
    function roi(y) {
      thoiDau(); san = y > 1 ? ROI.mepSup() : 0;
      if (dung) { c.L = y || c.L0; c.v = 0; luc = 'yen'; dat('ket'); keuCuu(); ban = true; ve(); ROI.tinh(); return; }
      if (c.L <= y + 1 && y > 1) { nangToi(y, () => { dat('ket'); keuCuu(); }); return; }
      luc = 'roi'; LOI.im(); thuc();
    }
    const batTat = () => c.tt === 'mo' || c.L > c.L0 + c.H * .2 ? roi(0) : mo();

    /* tay khách */
    function theoTro(e, day) {
      const r = rem.getBoundingClientRect(), y = e.clientY - r.top, k = Math.floor((c.H - (y + c.L) - c.RAY) / c.S);
      const dy = tro.cu === undefined ? 0 : e.clientY - tro.cu; tro.cu = e.clientY;
      tro.x = e.clientX - r.left; tro.y = y; tro.dich = .95;
      if (!dung && k >= 0 && k < N) for (let j = -2; j <= 2; j++) if (k + j >= 0 && k + j < N) gv[k + j] += kep(dy * (day ? .5 : 1.5), -16, 16) * Math.exp(-j * j * .7);
      ban = true; thuc(); ROI.nhin(tro.x);
    }
    tam.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      thoiDau();
      try { tam.setPointerCapture(e.pointerId); } catch (_) { /* con trỏ giả lập thì bỏ qua */ }
      keo = { y0: e.clientY, y: e.clientY, L: c.L, t: performance.now(), di: 0, thoat: dung || (c.tt !== 'ket' && c.tt !== 'dau'), vy: 0, tm: performance.now() };
      if (c.tt === 'dau') dat('ket');
      if (!dung) luc = 'keo';
      tro.cu = e.clientY; theoTro(e, true);
    });
    tam.addEventListener('pointermove', e => {
      if (keo) {
        const t = performance.now(), dy = keo.y - e.clientY; keo.vy = keo.vy * .6 + dy / Math.max(4, t - keo.tm) * 1000 * .4; keo.tm = t;
        keo.y = e.clientY; keo.di = Math.max(keo.di, Math.abs(keo.y0 - keo.y));
        if (dung) { c.L = kep(keo.L + keo.y0 - keo.y, 0, c.Lx); ban = true; ROI.tinh(); }
      }
      theoTro(e, !!keo);
    });
    // cửa mở rồi, Nhịp vẫn nghiêng theo con trỏ ở bất cứ chỗ nào trong tiệm
    mat.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') ROI.nhin(e.clientX - rem.getBoundingClientRect().left); });
    tam.addEventListener('pointerleave', () => { if (!keo) { tro.dich = 0; tro.cu = undefined; thuc(); } });
    function buong(huy) {
      if (!keo) return;
      const k = keo; keo = null; tro.dich = 0; tro.cu = undefined;
      const cham = !huy && k.di < 7 && performance.now() - k.t < 500;
      if (cham) return batTat();
      const tuMo = k.L > c.Lx - 4;
      if (k.thoat && (k.vy > 520 || c.L > (tuMo ? c.Lx - c.H * .13 : c.L0 + c.H * .15))) return mo();
      if (c.L < c.L0 * .55) return roi(0);
      roi(c.L0);
    }
    tam.addEventListener('pointerup', () => buong(false));
    tam.addEventListener('pointercancel', () => buong(true));
    // bàn phím và trình đọc màn hình bấm nút thì detail bằng 0; chuột và tay đã xử lý ở trên
    tay.addEventListener('click', e => { if (!e.detail) batTat(); });
    tay.addEventListener('keydown', e => {
      const h = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (!h) return;
      e.preventDefault(); thoiDau();
      const y = kep((luc === 'nang' ? dich : c.L) + h * c.H * .16, 0, c.Lx);
      if (y >= c.Lx - 6) return mo();
      if (y <= 2) return roi(0);
      if (dung) { c.L = y; dat('giua'); ban = true; ve(); ROI.tinh(); return; }
      LOI.im(); dat('giua'); nangToi(y);
    });
    // bấm Tab vào phim hay web trong tiệm mà cửa còn che thì cửa tự lên
    long.addEventListener('focusin', () => { if (c.tt !== 'mo') mo(); });
    addEventListener('scroll', () => { if (c.tt === 'ket' && scrollY > 30 && scrollY < innerHeight) mo(); }, { passive: true });

    /* Mở màn: cửa nhích lên hai lần, đều kẹt, rồi Nhịp cúi xuống nhìn ra. */
    function moDau() {
      const som = !choMo; choMo = false; tDen = dung ? 1 : 0; hopCua.classList.add('sang'); ban = true; thuc();
      if (som || c.tt !== 'ket' || luc !== 'yen' || keo) return;
      if (dung) { ve(); ROI.tinh(); keuCuu(); return; }
      dat('dau'); c.L = c.L0 * .5; ban = true;
      dem = setTimeout(() => nangToi(c.L0 * .98, () => { dap(520); dem = setTimeout(() => nangToi(c.L0 * .8, () => nangToi(c.L0, () => { dap(620); dat('ket'); keuCuu(); })), 160); }), 420);
      thuc();
    }
    // thẻ tự lắc nhẹ khi khách chưa đụng vào
    setInterval(() => { if (c.tt === 'ket' && luc === 'yen' && !keo && !dung && thayTiem && !document.hidden) { theV += 95; gv[0] += 5; gv[1] -= 4; thuc(); } }, 3600);

    async function dungMay() {
      try { may = VL.tao(cv); } catch (e) { may = null; }
      if (!may) return;
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); goc.classList.remove('co-ve'); ao = null; });
      cv.addEventListener('webglcontextrestored', () => location.reload());
      await may.san(['son', 'cua']);
      try { nuong(); ve(); goc.classList.add('co-ve'); } catch (e) { console.error(e); may = null; }
    }
    khiDoiDung.push(x => { if (x) { thoiDau(); if (tDen >= 0) tDen = 1; if (luc !== 'yen' || c.tt === 'dau' || c.tt === 'dong') { const l = luc; luc = 'yen'; keo = null; if (l === 'mo' || p() > .5) { c.L = c.Lx; dat('mo'); } else { c.L = c.L0; dat('ket'); keuCuu(); } } c.v = 0; g.fill(0); lac.fill(0); ban = true; ve(); ROI.tinh(); } else { thuc(); ROI.canh(); } });
    return { c, theo, xuong: () => luc === 'roi', dungMay, do_, moDau, mo, dong: () => roi(0), thuc, keuCuu, doiThu, noiMo, keLai: () => { nuong(); ban = true; thuc(); } };
  })();

  /* ---------- Nhịp: khung hình 3D vẽ sẵn, kẹt dưới mép cửa ----------
     Lúc cửa kẹt thì Nhịp dẫn, cửa đi theo mép ghi trong từng khung. Lúc khách kéo hay cửa rơi thì cửa dẫn, Nhịp lấy khung hợp với độ cao mép cửa.
     Khung và mép lệch nhau vài phần trăm thì khung giãn theo cho đầu luôn chạm cửa, gót chân là chỗ đứng yên. Các khung xuất từ bộ Nhịp 3D. */
  const ROI = (() => {
    const lop = $('.lop-nhip'), hop = $('.roi-hop'), cv = $('.roi'), x = cv.getContext('2d'), nut = $('.cham');
    const ten = matchMedia('(max-width: 719px)').matches ? 'nhip-ket-nho' : 'nhip-ket', thu = 'trang-chu/hinh/';
    const KET = 2.3, SUP = 2.17, VOI = 3.6, tam = [], cho = new Image(), CHO = { px: 112, g: KET, ox: -1.562, day: 0.018 };
    let B = null, coCho = false, h = 0, W = 0, H = 0, D = 1;
    cho.src = thu + 'nhip-ket-cho.webp'; cho.decode().then(() => { coCho = true; ve(); }, () => {});
    /* đoạn đang diễn: ten, t giây, toc nhanh chậm, bien gồng cao thấp. moi: hết đoạn thì tới đoạn nào */
    const d = { ten: 'tho', t: 0, toc: 1, bien: 1, moi: null }, s = { y: 0, yv: 0, nhin: 0, nhinDich: 0, chop: 0, henChop: 2, gio: 0, met: 0 };
    let k = -1, g = KET, dangMo = false, truocL = 0, xuongDan = 0, luot = 0, vua = '';
    const co = i => i >= 0 && !!tam[B.khung[i][0]];

    async function tai() {
      await new Promise((xong, hong) => { const sc = document.createElement('script'); sc.src = thu + ten + '.js'; sc.onload = xong; sc.onerror = hong; document.head.append(sc); });
      B = window.NHIP;
      for (const nhom of B.nhom) {
        await Promise.all(nhom.map(async i => { const im = new Image(); im.src = `${thu}${ten}-${i + 1}.webp`; await im.decode(); tam[i] = im; }));
        if (dung) tinh(); else if (thayTiem) chay(khung);
      }
    }
    const nap = () => setTimeout(() => tai().catch(() => {}), 60);
    if (document.readyState === 'complete') nap(); else addEventListener('load', nap, { once: true });

    const cao = () => hop.clientWidth / 2.1;
    function canh() {
      W = hop.clientWidth; H = hop.clientHeight; h = cao(); D = nguyen(2);
      const w = Math.round(W * D), c = Math.round(H * D); if (cv.width !== w || cv.height !== c) { cv.width = w; cv.height = c; }
      if (dung) tinh(); else { ve(); if (thayTiem) chay(khung); }
    }
    const khe = () => (CUA.c.L - CUA.c.san) / CUA.c.U;

    function ve() {
      const c = CUA.c; if (!h || !c.H) return;
      const U = c.U, px = .85 * h, san = 1.27 * h, sau = g < 2.13;
      lop.classList.toggle('sau', sau);
      nut.style.height = Math.min(h, Math.max(0, c.L - c.san)).toFixed(0) + 'px';
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      const f = B && co(k) ? B.khung[k] : null; if (!f && !coCho) return;
      // khung nào có mép cửa thì giãn cho khớp mép cửa thật
      const gk = f ? f[7] : CHO.g, gian = sau ? 1 : gk ? kep(g / gk, .93, 1.07) : 1 + (dung ? 0 : Math.sin(s.gio * 2.3) * .006), nhun = kep((KET + .3 - g) / .5, 0, 1), bay = f ? Math.max(0, f[10]) * U - s.y : 0;
      // bóng trên sàn: một quầng rộng dưới thân, người lún thì quầng đậm và bè ra; hai vệt sát hai đế giày, nhấc chân thì nhạt
      const quang = (X, R, det, dam) => { const b = x.createRadialGradient(0, 0, 0, 0, 0, R); b.addColorStop(0, `rgba(34,9,2,${dam})`); b.addColorStop(.5, `rgba(34,9,2,${dam * .55})`); b.addColorStop(1, 'rgba(34,9,2,0)'); x.save(); x.translate(X, san - .012 * h); x.scale(1, det); x.fillStyle = b; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore(); };
      const nhac = kep(bay / (.5 * h), 0, .8), ct = f ? f[8] : -0.51, cp = f ? f[9] : 0.441;
      quang(px + ((ct + cp) / 2 + .16) * U, (1.32 + .2 * nhun) * U * (1 - nhac * .4), .15, (.46 + .2 * nhun) * (1 - nhac));
      for (const X of [ct, cp]) quang(px + (X + .03) * U, .46 * U * (1 - nhac * .3), .17, .72 * (1 - nhac));
      if (f) { const t = U / B.px, r = gian; x.drawImage(tam[f[0]], f[1], f[2], f[3], f[4], px + f[5] * t, san + f[6] * t * r + s.y, f[3] * t, f[4] * t * r); }
      else { const t = U / CHO.px; x.drawImage(cho, px + CHO.ox * U, san + CHO.day * U - cho.height * t * gian, cho.width * t, cho.height * t * gian); }
      // cửa sập xuống thì trong tiệm tối, Nhịp tối theo
      const toi = kep((SUP - g) * .5, 0, .72); if (toi > .01) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(28,10,4,${toi})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
    }

    /* Khung gần nhất trong một dãy xếp theo độ cao mép cửa. */
    function ganNhat(ten) { const q = B.doan[ten]; let i = 0; q.g.forEach((v, j) => { if (Math.abs(v - g) < Math.abs(q.g[i] - g)) i = j; }); return q.k[i]; }
    /* Khung và mép cửa của đoạn đang diễn ở giây t. */
    function doc(q, t) { let i = 0; while (i < q.t.length - 1 && q.t[i + 1] <= t) i++; const j = i + 1 < q.t.length ? i + 1 : i, a = q.t[i], b = j > i ? q.t[j] : q.dai; const u = b > a ? kep((t - a) / (b - a), 0, 1) : 0; return { k: q.k[u > .5 ? j : i], g: q.g ? q.g[i] + ((j > i ? q.g[j] : KET) - q.g[i]) * u : 0 }; }
    function dien(ten, t = 0, toc = 1, moi = null) { Object.assign(d, { ten, t, toc, moi, bien: 1 }); }
    const tin = (a, b) => a + Math.random() * (b - a);

    /* Lúc kẹt: thở, lấy hơi gồng, đuối, sụp, thở dốc, ngó khách. Mỗi lượt một khác, quãng nghỉ dài ngắn không đều. */
    function hetDoan() {
      if (d.ten !== 'tho') { s.met = d.ten === 'xin' ? .35 : 1; luot = tin(0, 1) < .35 ? 2 : 1; dien('tho', 0, 1 + s.met * .7); return; }
      if (--luot > 0 || !co(B.doan.gong1.k[0])) { s.met *= .45; dien('tho', 0, tin(.88, 1.1) + s.met * .7); return; }
      let ds = ['gong1', 'gong2', 'xin'].filter(t => t !== vua && co(B.doan[t].k[3])); if (!ds.length) ds = ['gong1'];
      vua = ds[Math.floor(Math.random() * ds.length)]; dien(vua, 0, tin(.88, 1.12)); d.bien = tin(.8, 1.14);
    }
    function luotKet(dt, t) {
      const q = B.doan[d.ten]; d.t += dt * d.toc;
      const tho = d.ten === 'tho', het = tho ? 2.5 : q.dai; if (d.t >= het) { hetDoan(); return luotKet(.0001, t); }
      const r = doc(q, tho ? (d.t > 1.25 ? 2.5 - d.t : d.t) : d.t); let run = 0;
      k = r.k; g = r.g > KET ? KET + (r.g - KET) * d.bien : r.g;
      if (d.ten[0] === 'g' && r.g > KET + .08 && d.t > 1) { run = kep((r.g - KET) * 5, 0, 1); g += (Math.sin(t * 71) + Math.sin(t * 47 + 1)) * .0055 * run; }
      if (tho && s.chop > 0 && d.t < 2.3) k = B.doan.chop.k[s.chop > .05 && s.chop < .11 ? 1 : 0];
      CUA.theo(CUA.c.san + g * CUA.c.U, dt, run);
    }
    /* Cửa dẫn: khách đang kéo, cửa đang rơi, hay cửa đã mở. */
    function luotCua(dt) {
      const vg = (g - truocL) / dt; truocL = g; xuongDan = vg < -.25 ? xuongDan + dt : vg > .25 ? 0 : xuongDan;
      if (g > VOI) {
        const hoang = dangMo === 'do';
        if (!dangMo) { dangMo = true; dien('phao'); }
        else if (xuongDan > .02 && g < (CUA.xuong() ? 99 : 4.6) && !hoang) { dangMo = 'do'; dien('giat'); }
        else if (hoang && vg > .25) { dangMo = true; dien('phao', .28); }
        const q = B.doan[d.ten] || B.doan.phao; d.t += dt * d.toc;
        if (q.dai && d.t >= q.dai && d.ten !== 'nhin') {
          if (d.ten === 'giat') d.t = q.dai;
          else if (d.ten === 'phao') { luot = 4; dien('vay'); } else if (d.ten === 'vay') --luot > 0 ? d.t = 0 : dien('ve'); else dien('nhin');
        }
        if (d.ten === 'nhin' || !q.dai) { s.nhin += (s.nhinDich - s.nhin) * Math.min(1, dt * 7); k = s.chop > 0 && Math.abs(s.nhin) < .5 ? B.doan.chopMo.k[s.chop > .05 && s.chop < .11 ? 1 : 0] : B.doan.nhin.k[Math.round(s.nhin * 2) + 2]; }
        else k = doc(q, d.t).k;
        if (!co(k)) k = B.doan.nang.k[B.doan.nang.k.length - 1];
        return;
      }
      dangMo = false; k = khungTheoMep(); dien('tho');
    }
    function khungTheoMep() {
      if (g < SUP) return ganNhat('nep');
      const roi = CUA.xuong() && co(B.doan.roi.k[0]); return ganNhat(roi ? 'roi' : 'nang');
    }
    function khung(dt, t) {
      if (!thayTiem || dung) return false;
      s.gio = t; const c = CUA.c;
      s.yv += 2600 * dt; s.y += s.yv * dt; if (s.y > 0) s.y = s.yv = 0;
      if (s.chop > 0) s.chop -= dt; else if ((s.henChop -= dt) < 0) { s.chop = .16; s.henChop = tin(1.6, 4.6); }
      if (!B || !tam[B.nhom[0][0]]) { g = khe(); ve(); return !B ? coCho && c.tt !== 'ket' : true; }
      if (c.tt === 'ket' && c.yen) luotKet(dt, t); else { g = khe(); luotCua(dt); }
      ve(); return true;
    }
    /* Đứng yên: kẹt thì hiện dáng cầu cứu dưới cửa, còn lại lấy khung theo mép cửa. */
    function tinh() {
      if (!CUA.c.H) return;
      s.y = s.yv = s.chop = s.nhin = 0; dangMo = false; dien('tho'); g = khe();
      if (B) { k = g > VOI ? B.doan.nhin.k[2] : CUA.c.tt === 'ket' && co(B.doan.xin.k[4]) ? B.doan.xin.k[4] : khungTheoMep(); if (!co(k)) k = ganNhat('nang'); }
      ve();
    }
    const nhay = m => { if (dung || CUA.c.tt !== 'mo') return; s.yv = -Math.sqrt(2 * 2600 * .1 * h * m); s.y = -1; };
    const LOI_CHAM = ['Phim với web mẫu đó, bạn coi cái nào trước?', 'Bấm vô phim để nghe tiếng nha.', 'Muốn đóng cửa thì kéo xuống, mình đội lên lại.'];
    let cham = 0;
    nut.addEventListener('click', () => {
      if (CUA.c.tt !== 'mo') return CUA.doiThu();
      nhay(1.2); if (B && !dung) { luot = 3; dien('vay'); chay(khung); }
      const cau = $('.khung-bang').clientWidth ? [...LOI_CHAM, 'Bấm chữ Quá hạn thử, bảng tự tính lại đó.'] : LOI_CHAM;
      LOI.noi(cau[cham++ % cau.length], CUA.noiMo(), 4);
    });
    return {
      canh, tinh, nhay, cao, mepSup: () => CUA.c.san + SUP * CUA.c.U,
      gong() { if (B && co(B.doan.gong1.k[0])) { vua = 'gong1'; dien('gong1', 0, 1.08); d.bien = 1.14; chay(khung); } },
      sup() { if (B && co(B.doan.gong1.k[0])) { dien('gong1', 3.02); chay(khung); } },      // vừa đỡ cửa rơi: diễn từ lúc lún
      vay() { if (B && !dung) chay(khung); },
      nhin(xt) { s.nhinDich = kep((xt - (CUA.c.W - .7 * h)) / (CUA.c.W * .5), -1, 1); },
      thuc: () => { if (!dung) chay(khung); },
      xem: () => ({ ten: d.ten, t: d.t, k, g, mep: khe(), gk: B && k >= 0 ? B.khung[k][7] : 0 })
    };
  })();

  /* ---------- tờ công nợ treo trên tường: bấm tình trạng thì số tính lại, công thức y như tệp Excel tải về ---------- */
  const BANG = (() => {
    const b = $('.khung-bang'), tong = $('tfoot td', b), viet = v => Math.round(v).toLocaleString('vi-VN');
    const hang = $$('tbody tr', b).map(tr => ({ so: $('td', tr), nut: $('button', tr), ten: $('th', tr).textContent, no: +tr.dataset.no, han: new Date(tr.dataset.han + 'T00:00:00'), xong: tr.dataset.xong === '1' }));
    function tinhTrang(h) {
      if (h.xong) return ['Đã xong', 'xong'];
      const ngay = Math.round((h.han - new Date().setHours(0, 0, 0, 0)) / 864e5);
      return ngay < 0 ? ['Quá hạn', 'tre'] : ngay <= 7 ? ['Sắp đến hạn', 'gan'] : ['Chưa đến hạn', 'xa'];
    }
    function ghi(h) { const [t, k] = tinhTrang(h); h.nut.textContent = t; h.nut.dataset.k = k; h.nut.setAttribute('aria-label', `${t}, ${h.ten}. Bấm để đổi ${h.xong ? 'lại' : 'thành đã trả'}`); }
    function khung(dt) {
      let song = false;
      for (const h of hang) {
        const d = (h.xong ? 0 : h.no) - h.hien; if (!d) continue;
        h.hien += dung || Math.abs(d) < 2e5 ? d : d * Math.min(1, dt * 8); h.so.textContent = viet(h.hien); song = true;
      }
      tong.textContent = viet(hang.reduce((t, h) => t + h.hien, 0)) + ' đồng';
      return song;
    }
    for (const h of hang) {
      h.hien = h.xong ? 0 : h.no; ghi(h);
      h.nut.addEventListener('click', () => {
        h.xong = !h.xong; ghi(h); chay(khung); ROI.nhay(h.xong ? .8 : .3);
        LOI.noi(!h.xong ? 'Ủa, chưa trả hả? Cộng lại nè.' : hang.every(x => x.xong) ? 'Hết nợ, nhẹ cả người!' : 'Thu được rồi, tổng tự trừ luôn.', CUA.noiMo(), 4);
      });
    }
    return { hang, tong };
  })();

  /* ---------- nền màn đầu ---------- */
  const them = $('.them');
  function nenTiem() {
    if (!tho) return;
    const l = $('.long'), W = l.clientWidth, H = l.clientHeight, hep = W < 560;
    son($('.nen'), 'tiem', W, H, { uNen: hep ? .83 : .815, uGach: hep ? .15 : .205, uTren: mau('#ffc34d'), uDuoi: mau('#ee6b1f') }, 2);
    for (const [q, i] of [['.tru-trai', 3], ['.tru-phai', 6]]) { const c = $(q); son(c, 'tuong', c.clientWidth, c.clientHeight, { uSon: mau('#f0c27a'), uHat: i, uCu: .9, uChan: hep ? 60 : 96, uSonChan: mau('#1f6b4e'), uGio: [0, 0, 0, 0], uVien: 40 }); }
    son($('.da'), 'da', them.clientWidth, them.clientHeight, { uMat: 26, uTrong: .35, uNgay: 1, uXi: mau('#eadfca') }, 2);
  }
  let henNen = 0;
  new ResizeObserver(() => { CUA.do_(); clearTimeout(henNen); henNen = setTimeout(() => { if (sanSang) nenTiem(); }, 160); }).observe(mat);
  new IntersectionObserver(ds => { thayTiem = ds[ds.length - 1].isIntersecting; if (thayTiem) { CUA.thuc(); ROI.thuc(); } }).observe(tiem);
  // màn hẹp thì cửa che gần hết, đợi cửa mở mới tải phim cho đỡ tốn mạng
  phimTiem.forEach(v => giuPhim(v, !matchMedia('(max-width: 719px)').matches));

  /* ---------- dãy phố phim mẫu ---------- */
  const hepPho = matchMedia('(max-width: 980px)');
  const NHA = $$('.day-nha .nha').map((el, i) => {
    const o = $('.o-phim', el), cua = $('.cua-nho', el), nho = $('video.nho', el), nut = $('.tieng', el);
    const n = { el, o, cua, nho, nut, i, nhan: $('.nhan', nut), ten: nut.dataset.phim, y: 0, v: 0, M: 1, mo: false, trong: false, daMo: false, to: null, hen: 0 };
    cua.style.setProperty('--son', el.dataset.son); el.style.setProperty('--tuong', el.dataset.tuong);
    giuPhim(nho, false);
    nut.setAttribute('aria-label', 'Bật tiếng phim ' + n.ten);
    nut.addEventListener('click', () => dangNghe === n ? tatTieng() : batTieng(n));
    return n;
  });
  const NHA_BAN = $('.nha-ban'); NHA_BAN.style.setProperty('--tuong', NHA_BAN.dataset.tuong); $('.cua-nho', NHA_BAN).style.setProperty('--son', NHA_BAN.dataset.son);
  let dangNghe = null;

  function khungPho(dt) {
    let song = false;
    for (const n of NHA) {
      const k = Math.ceil(dt / .0084), h = dt / k;
      for (let j = 0; j < k; j++) {
        if (n.mo) { n.v += (88 * (n.M + 6 - n.y) - 10.5 * n.v) * h; n.y += n.v * h; if (n.y > n.M) { n.y = n.M; n.v = n.v > 70 ? -n.v * .32 : 0; } }
        else { n.v -= 3000 * donVi() * h; n.y += n.v * h; if (n.y < 0) { n.y = 0; n.v = n.v < -150 ? -n.v * .26 : 0; } }
      }
      if (n.v !== 0 || (n.mo ? n.y < n.M : n.y > 0)) song = true;
      n.cua.style.transform = `translate3d(0,${(-n.y).toFixed(1)}px,0)`;
    }
    return song;
  }
  function cuaNha(n, mo) {
    clearTimeout(n.hen);
    if (n.mo === mo) return;
    n.mo = mo; moPhim(n.nho, mo && !n.to);
    if (dung) { n.y = mo ? n.M : 0; n.v = 0; n.cua.style.transform = `translate3d(0,${-n.y}px,0)`; } else chay(khungPho);
  }
  /* Cửa nào nên mở: đang nghe một phim thì ba tiệm kia kéo cửa xuống cho đỡ ồn. */
  function xetNha() {
    NHA.forEach(n => {
      const mo = dangNghe ? n === dangNghe : n.trong || (n.daMo && !hepPho.matches) || dung;
      if (mo && n.trong) n.daMo = true;
      clearTimeout(n.hen);
      if (mo && !n.mo && !dung && !dangNghe) n.hen = setTimeout(() => cuaNha(n, true), 120 + (hepPho.matches ? 0 : n.i * 170)); else cuaNha(n, mo);
    });
  }
  khiDoiDung.push(xetNha);
  const ioNha = new IntersectionObserver(ds => {
    ds.forEach(e => { const n = NHA.find(m => m.o === e.target); n.trong = e.intersectionRatio >= (hepPho.matches ? .6 : .3); if (dangNghe === n && e.intersectionRatio < .1) tatTieng(); });
    xetNha();
  }, { threshold: [0, .1, .3, .6, .9] });
  NHA.forEach(n => ioNha.observe(n.o));

  function batTieng(n) {
    if (dangNghe) tatTieng(true);
    dangNghe = n; n.el.classList.add('nghe'); n.nhan.textContent = 'Đang tải…'; n.nut.setAttribute('aria-label', 'Tắt tiếng phim ' + n.ten);
    const ma = n.el.dataset.ma, v = document.createElement('video'), t = document.createElement('i');
    v.playsInline = true; v.preload = 'auto'; v.src = `anh/b-bs-v-${ma}.mp4`; v.tabIndex = -1; v.className = 'to'; v.setAttribute('aria-hidden', 'true');
    t.className = 'tien'; n.o.insertBefore(v, n.nut); n.o.append(t); n.to = v; n.tien = t;
    v.addEventListener('playing', () => { v.classList.add('chay'); if (dangNghe === n) { n.nhan.textContent = 'Tắt tiếng'; n.nho.pause(); } });
    v.addEventListener('timeupdate', () => t.style.setProperty('--t', v.duration ? v.currentTime / v.duration : 0));
    v.addEventListener('ended', () => { if (dangNghe === n) tatTieng(); });
    v.addEventListener('error', () => {
      if (dangNghe !== n) return; tatTieng();
      if ($('.loi-phim', n.o)) return;
      const p = document.createElement('p'), a = document.createElement('a'); p.className = 'loi-phim'; p.setAttribute('role', 'status'); a.href = v.src; a.textContent = 'Mở thẳng tệp phim'; p.append('Phim chưa chạy được. ', a); n.o.append(p);
    });
    const h = v.play(); if (h) h.catch(() => {});
    xetNha();
  }
  function tatTieng(chuyen) {
    const n = dangNghe; if (!n) return; dangNghe = null;
    n.el.classList.remove('nghe'); n.nhan.textContent = 'Bật tiếng'; n.nut.setAttribute('aria-label', 'Bật tiếng phim ' + n.ten);
    const v = n.to; n.to = null; v.pause(); v.classList.remove('chay'); n.tien.remove(); setTimeout(() => { v.removeAttribute('src'); v.load(); v.remove(); }, 380);
    moPhim(n.nho, n.mo);
    if (chuyen !== true) xetNha();
  }

  new IntersectionObserver((ds, io) => { if (ds.some(e => e.isIntersecting)) { NHA_BAN.classList.add('toi-noi'); io.disconnect(); } }, { threshold: .45 }).observe($('.o-phim', NHA_BAN));

  /* Mỗi khung hình sơn một nhà, khách đang cuộn không thấy khựng. */
  let lanSon = 0;
  async function vePho() {
    if (!tho) return;
    const k = donVi(), D = nguyen(2) * k, lan = ++lanSon;
    $$('.via-he').forEach(v => son(v, 'da', v.clientWidth, v.clientHeight, { uMat: 20, uTrong: 0, uNgay: 1, uXi: mau('#cfc6b4') }, 1.5));
    for (const el of [...NHA.map(n => n.el), NHA_BAN]) {
      const cv = $('.tuong', el), w = cv.clientWidth / k, gio = +el.dataset.gio, vien = w / Math.round(w / 38), so = Math.floor((w - 24) / vien);
      const cao = gio * vien, le = (w - so * vien) / 2;
      son(cv, 'tuong', cv.clientWidth, cv.clientHeight, { uSon: mau(el.dataset.tuong), uHat: +el.dataset.hat, uCu: .85, uChan: 24, uSonChan: mau('#6f5f52'), uGio: gio ? [le, 22, so * vien, cao] : [0, 0, 0, 0], uVien: vien });
      const c = $('.cua-nho', el), W = c.clientWidth / k, H = c.clientHeight / k, S = kep(H / 27, 13, 17);
      const dong = (el.dataset.chu || '').split('|').filter(Boolean), co = dong.length ? Math.min(W * .84 / Math.max(...dong.map(rongChu)), 62) : 0;
      const net = tho.net(keChu(W, H, D, dong.map((chu, i) => ({ chu, co, y: H * .42 + (i - (dong.length - 1) / 2) * co * .96 + co * .35, khoi: 2 }))));
      const chung = { uH: H, uS: S, uRay: 18 }, ao = tho.sonSan(W, H, D, { ...chung, uNet: net, uSon: mau(el.dataset.son), uChu: KEM, uBong: mau('#2a0d08'), uCu: .8 });
      son(c, 'cua', c.clientWidth, c.clientHeight, { ...chung, uL: 0, uG: new Float32Array(64), uLac: new Float32Array(64), uTro: [0, 0, 0], uDen: .5, uNgay: 1, uTrong: .4, uCu: .8, uAo: ao.t });
      tho.gl.deleteTexture(net); tho.gl.deleteTexture(ao.t); tho.gl.deleteFramebuffer(ao.f);
      await new Promise(r => requestAnimationFrame(r)); if (lan !== lanSon) return;
    }
  }
  function doPho() {
    NHA.forEach(n => { n.M = Math.max(1, n.o.clientHeight - 16 * donVi()); if (n.mo) { n.y = n.M; n.v = 0; n.cua.style.transform = `translate3d(0,${-n.y}px,0)`; } });
    dayDien();
  }
  /* Dây điện vắt ngang trời, thứ con phố nào cũng có. Chỉ đi giữa tiêu đề và mái nhà, không gạch ngang chữ. */
  function dayDien() {
    const cv = $('.day-dien'), p = $('.pho'), k = donVi(), W = p.clientWidth / k, tren = $('.day-pho').offsetTop / k, H = tren + 150, D = nguyen(2) * k;
    cv.width = W * D; cv.height = H * D; cv.style.height = H * k + 'px';
    const x = cv.getContext('2d'); x.scale(D, D); x.lineCap = 'round';
    [[10, -8, 26, 2.2], [19, 0, 34, 1.6], [24, 8, 30, 2.6], [36, 15, 44, 1.4], [44, 26, 36, 1.8]].forEach(([a, b, vong, day], i) => {
      const y1 = tren + a, y2 = tren + b, g = W * (.42 + i * .035);
      x.strokeStyle = '#2b221f'; x.lineWidth = day; x.beginPath(); x.moveTo(-10, y1); x.quadraticCurveTo(g * .5, (y1 + y2) / 2 + vong, g, (y1 + y2) / 2 + vong * .1); x.quadraticCurveTo((g + W) * .5, (y1 + y2) / 2 + vong * .8, W + 10, y2); x.stroke();
      x.strokeStyle = '#ffffff40'; x.lineWidth = .7; x.translate(0, -day * .4); x.stroke(); x.translate(0, day * .4);
    });
  }

  /* ---------- cửa sắt kéo của phần web mẫu ---------- */
  const CONG = (() => {
    const o = $('#o-web'), xem = $('#xem'), ngoi = $('.ngoi'), cv = $('.cong'), x = cv.getContext('2d'), tay = $('.tay-cong'), li = $$('.ke-hieu li'), anh = $('img', xem);
    let k = 1, W = 0, H = 0, D = 1, tui = 0, B = 0, N = 9, q = 0, qv = 0, doan = 0, dich = 0, dangI = 0, keI = -1, keo = null, video = $('video', xem);
    giuPhim(video);
    /* Nhịp ngồi dưới chân tường: cửa sắt dập hay khách chạm vào thì giật mình. */
    const giatMinh = () => { ngoi.classList.remove('giat'); void ngoi.offsetWidth; ngoi.classList.add('giat'); };
    ngoi.addEventListener('pointerdown', giatMinh);
    function do_() {
      k = donVi(); W = o.clientWidth / k; H = o.clientHeight / k; if (!W) return; D = nguyen(2) * k; tui = parseFloat(getComputedStyle(o).paddingLeft) / k;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D); B = W / 2 - tui; N = W < 560 ? 6 : 10; ve();
    }
    /* Một cánh: hàng thanh đứng nối nhau bằng thanh chéo dài không đổi, nên thanh đứng càng sát thì thanh chéo càng dựng. */
    function canh(phai, bong) {
      const day = tui - 5 + q * (B + 5), bx = Math.max(3, W < 560 ? 4 : 8), tren = 11, duoi = H - 12, hang = Math.max(3, Math.round((duoi - tren) / (W < 560 ? 52 : 82))), cao = (duoi - tren) / hang;
      const dMo = (B + tui) / N, dai = Math.hypot(dMo, cao * .62), xs = [];
      for (let i = 0; i <= N; i++) { const t = i / N, u = t + (doan * .22) * t * (1 - t); xs.push(3 + u * (day - 3)); }
      const X = v => phai ? W - v : v;
      const duong = (x1, y1, x2, y2) => { x.beginPath(); x.moveTo(X(x1), y1); x.lineTo(X(x2), y2); x.stroke(); };
      const cheo = (rong, mauSac, lx, ly) => {
        x.lineWidth = rong; x.strokeStyle = mauSac;
        for (let i = 0; i < N; i++) {
          const d = xs[i + 1] - xs[i], r = Math.sqrt(Math.max(0, dai * dai - d * d)) * .5;
          for (let j = 0; j < hang; j++) { const yc = tren + (j + .5) * cao; duong(xs[i] + lx, yc - r + ly, xs[i + 1] + lx, yc + r + ly); duong(xs[i] + lx, yc + r + ly, xs[i + 1] + lx, yc - r + ly); }
        }
      };
      x.lineCap = 'round';
      const mong = W < 560 ? .62 : 1;
      if (bong) { cheo(6 * mong, 'rgba(20,6,0,.34)', 0, 0); for (const v of xs) { x.fillStyle = 'rgba(20,6,0,.36)'; x.fillRect(X(v) - bx / 2, tren, bx, duoi - tren); } return; }
      cheo(6.4 * mong, '#0c3324', 0, .9); cheo(4.8 * mong, '#1f7a58', 0, 0); cheo(1.3 * mong, '#8fd6b3', 0, -1.3 * mong);
      for (let i = 0; i < N; i++) for (let j = 0; j < hang; j++) {       // đinh tán ở chỗ hai thanh bắt chéo
        const xc = X((xs[i] + xs[i + 1]) / 2), yc = tren + (j + .5) * cao;
        x.fillStyle = '#0c3324'; x.beginPath(); x.arc(xc, yc + .8, 4.4 * mong, 0, 7); x.fill(); x.fillStyle = '#d8c27a'; x.beginPath(); x.arc(xc, yc, 3.2 * mong, 0, 7); x.fill(); x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(xc - .9, yc - 1, 1.1 * mong, 0, 7); x.fill();
      }
      xs.forEach((v, i) => {
        const r = i === N ? bx * 1.7 : bx, l = X(v) - r / 2;
        x.fillStyle = '#0d3a29'; x.fillRect(l, tren, r, duoi - tren); x.fillStyle = '#23805d'; x.fillRect(l + r * .16, tren, r * .58, duoi - tren); x.fillStyle = '#7cc9a4'; x.fillRect(l + r * .24, tren, Math.max(1, r * .15), duoi - tren);
      });
    }
    function ve() {
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      x.save(); x.beginPath(); x.rect(0, 9, W, H - 18); x.clip();
      x.save(); x.translate(8, 9); canh(false, true); canh(true, true); x.restore();
      canh(false); canh(true); x.restore();
      tay.style.transform = `translate3d(${(-q * (B - 6) * k).toFixed(1)}px,-50%,0)`;
    }
    function thay(i) {
      const l = li[i], ma = l.dataset.ma; dangI = i;
      const v = video.cloneNode(false); v.removeAttribute('src'); v.classList.remove('chay'); v.dataset.src = `motion-web/ke/${ma}.mp4`; v.muted = true;
      ioPhim.unobserve(video); phim.delete(video); video.pause(); video.replaceWith(v); video = v; giuPhim(v);
      anh.src = `motion-web/ke/${ma}.webp`; anh.alt = l.dataset.thay; xem.href = $('.nut', l).href;
      tenTay();
    }
    function hieu(i) { li.forEach((l, j) => { l.classList.toggle('mo', i === j); $('.hieu', l).setAttribute('aria-expanded', String(i === j)); }); }
    const tenTay = () => tay.setAttribute('aria-label', `Kéo qua tiệm kế: ${$('.hieu', li[(dangI + 1) % li.length]).textContent}`);
    function khung(dt) {
      const n = Math.ceil(dt / .0084), h = dt / n;
      for (let k = 0; k < n; k++) {
        const cu = qv;
        qv += (keo ? 420 * (keo.q - q) - 36 * qv : dich ? 12.5 - 1.2 * qv : 64 * (0 - q) - 11.5 * qv) * h;
        q += qv * h;
        if (q > 1) { q = 1; if (qv > .8) giatMinh(); qv = qv > .8 ? -qv * .22 : 0; if (dich) { dich = 0; qv = 0; nghi = .24; xem.classList.add('tat'); } }
        if (q < 0) { q = 0; qv = qv < -.5 ? -qv * .3 : 0; }
        if (nghi > 0) {                  // cửa khép: tắt đèn, đổi tiệm, bật đèn rồi mới mở
          nghi -= h; q = 1; qv = 0;
          if (nghi < .11 && keI >= 0) { thay(keI); keI = -1; xem.classList.remove('tat'); }
        }
        doan += (kep((qv - cu) * 6 + qv * .55, -1.6, 1.6) - doan) * Math.min(1, h * 16);
      }
      ve();
      const song = keo || dich || nghi > 0 || Math.abs(qv) > .004 || q > .0006 || Math.abs(doan) > .01;
      if (!song) { q = qv = doan = 0; ve(); }
      return !!song;
    }
    let nghi = 0;
    function sang(i) {
      i = (i + li.length) % li.length; hieu(i);
      if (i === dangI && keI < 0) return;
      if (dung) { thay(i); return; }
      keI = i; dich = 1; chay(khung);
    }
    li.forEach((l, i) => {
      const b = $('.hieu', l); b.addEventListener('click', () => sang(i));
      b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); $('.hieu', li[(i + d + li.length) % li.length]).focus(); } });
    });
    /* Nắm chỗ nào trên khung cũng kéo được cửa: qua trái là tiệm kế, qua phải là tiệm trước. Chưa nhích thì vẫn là bấm vào web. */
    let nam = null, chan = false;
    const batKeo = e => { try { (nam.tay ? tay : o).setPointerCapture(e.pointerId); } catch (_) { /* con trỏ giả lập */ } keo = { q: nam.q0 }; dich = 0; if (!dung) chay(khung); };
    const nha_ = () => { nam = keo = null; if (keI >= 0) dich = 1; if (!dung) chay(khung); };
    o.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      chan = false; nam = { x: e.clientX, q0: q, dx: 0, di: 0, tay: tay.contains(e.target) };
      if (nam.tay) batKeo(e);
    });
    o.addEventListener('pointermove', e => {
      if (!nam) return;
      nam.dx = e.clientX - nam.x; nam.di = Math.max(nam.di, Math.abs(nam.dx));
      if (!keo && nam.di > 8) { chan = true; batKeo(e); }
      if (keo) keo.q = kep(nam.q0 + (nam.tay ? -nam.dx : Math.abs(nam.dx)) / (B * k), 0, 1);
    });
    o.addEventListener('pointerup', () => {
      if (!nam) return;
      const n = nam, k = keo; if (!k) { nam = null; return; }
      if (n.tay ? n.di < 7 || k.q > .42 : k.q > .3) { nam = keo = null; sang(dangI + (n.tay || n.dx < 0 ? 1 : -1)); } else nha_();
    });
    o.addEventListener('pointercancel', () => { if (nam) nha_(); });
    o.addEventListener('click', e => { if (chan && e.detail) { chan = false; e.preventDefault(); e.stopPropagation(); } }, true);
    o.addEventListener('dragstart', e => e.preventDefault());
    tay.addEventListener('click', e => { if (!e.detail) sang(dangI + 1); });
    tay.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); sang(dangI + d); } });
    tenTay();
    khiDoiDung.push(d => { if (d) { if (keI >= 0) thay(keI); keI = -1; dich = 0; xem.classList.remove('tat'); q = qv = doan = nghi = 0; nam = keo = null; ve(); } });
    new ResizeObserver(do_).observe(o);
    return { do_, sang, get q() { return q; } };
  })();
  function veTuongWeb() {
    const w = $('.web'), cv = $('.tuong', w), k = donVi(), W = w.clientWidth / k, gio = +getComputedStyle(w).getPropertyValue('--gio').match(/[\d.]+/)[0], le = parseFloat(getComputedStyle($('.san-khau')).paddingLeft) / k;
    const so = Math.floor((W - 2 * le) / gio), l = (W - so * gio) / 2;
    son(cv, 'tuong', w.clientWidth, w.clientHeight, { uSon: mau('#f2b544'), uHat: 7, uCu: .62, uChan: $('.chan-web').offsetHeight / k, uSonChan: mau('#1f6b4e'), uGio: [l, 30, so * gio, gio], uVien: gio }, 1.25, w);
  }

  /* Tường của hai phần dưới chỉ sơn khi khách sắp cuộn tới, và sau khi màn đầu đã xong. */
  let baoXong; const dauXong = new Promise(r => { baoXong = r; });
  function khiGan(el, tens, ve) {
    let da = false, hen = 0;
    const lam = async () => { if (!tho) return; await dauXong; await tho.san(tens); da = true; ve(); };
    new IntersectionObserver((ds, io) => { if (ds.some(e => e.isIntersecting)) { io.disconnect(); lam(); } }, { rootMargin: '700px 0px' }).observe(el);
    new ResizeObserver(() => { if (!da) return; clearTimeout(hen); hen = setTimeout(ve, 180); }).observe(el);
  }
  new ResizeObserver(doPho).observe($('.day-pho'));
  khiGan($('.pho'), ['tuong', 'son', 'cua', 'da'], vePho);
  khiGan($('.web'), ['tuong'], veTuongWeb);

  /* ---------- tường của các phần dưới ---------- */
  for (const [q, son_, hat, cu] of [['.sap', '#2747cf', 9, .1], ['.ke-toan', '#f0b49b', 4, .45], ['.thu', '#bf2f1f', 8, .1]]) {
    const el = $(q);
    khiGan(el, ['tuong'], () => son($('.tuong', el), 'tuong', el.clientWidth, el.clientHeight, { uSon: mau(son_), uHat: hat, uCu: cu, uChan: 0, uSonChan: mau('#1f6b4e'), uGio: [0, 0, 0, 0], uVien: 40 }, 1.25, el));
  }
  const ioToi = new IntersectionObserver(ds => ds.forEach(e => { if (e.isIntersecting) { e.target.classList.add('toi-noi'); ioToi.unobserve(e.target); } }), { threshold: .3 });
  $$('.tu, .day-the, .bi-thu').forEach(e => ioToi.observe(e));

  /* ---------- tủ hồ sơ kế toán: bấm nhãn nào thì tờ đó được rút lên ---------- */
  const HO_SO = $$('.ho-so li');
  function rut(i) { HO_SO.forEach((l, j) => { l.classList.toggle('mo', i === j); $('.nhan-hs', l).setAttribute('aria-expanded', String(i === j)); }); }
  HO_SO.forEach((l, i) => {
    const b = $('.nhan-hs', l); b.addEventListener('click', () => rut(i));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const k = (i + d + HO_SO.length) % HO_SO.length; rut(k); $('.nhan-hs', HO_SO[k]).focus(); } });
  });

  /* Tin mới nhất quá 7 ngày thì không gọi là tin 7 ngày qua nữa, kể cả khi trang lâu chưa được cập nhật. */
  const tinAi = $('#tin-ai'), ngayTin = $$('.cot-tin time').map(t => Date.parse(t.dateTime)).filter(Boolean);
  if (tinAi && ngayTin.length) tinAi.textContent = Date.now() - Math.max(...ngayTin) < 8 * 864e5 ? 'Tin AI 7 ngày qua' : 'Tin AI gần đây';

  /* ---------- ô email: chỉ đóng dấu khi máy chủ báo đã ghi ---------- */
  $$('.wl-form').forEach(f => {
    const em = $('input[name=email]', f), nut = $('.wl-gui', f), tb = $('.wl-tb', f), bi = f.closest('.bi-thu');
    const bao = (loai, chu) => { tb.className = 'wl-tb ' + loai; tb.textContent = chu; tb.hidden = false; em.setAttribute('aria-invalid', String(loai === 'wl-loi' && document.activeElement === em)); };
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const mail = em.value.trim(), chon = $('input[name=interest]:checked', f);
      if (!chon) { $('input[name=interest]', f).focus(); return bao('wl-loi', 'Bạn chọn giúp mình một mục nhé.'); }
      if (!mail) { em.focus(); return bao('wl-loi', 'Bạn chưa điền email.'); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { em.focus(); return bao('wl-loi', 'Email này hình như thiếu gì đó, bạn xem lại giúp mình.'); }
      if ($('input[name=website]', f).value) { f.reset(); return bao('wl-loi', 'Chưa gửi được. Bạn tải lại trang rồi thử lại nhé.'); }
      const goc_ = nut.textContent, cat = new AbortController(), cho = setTimeout(() => cat.abort(), 25000);
      nut.disabled = true; nut.textContent = 'Đang gửi…'; tb.hidden = true; bi.classList.remove('da-gui');
      const p = new URLSearchParams({ email: mail, interest: chon ? chon.value : '', source_page: location.pathname || f.dataset.nguon, timestamp: new Date().toISOString() });
      fetch(f.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: p.toString(), signal: cat.signal })
        .then(r => r.ok ? r.json().catch(() => ({})) : {})
        .then(d => {
          if (!d || d.ok !== true || d.skipped) return bao('wl-loi', d && d.error === 'invalid_email' ? 'Máy chủ báo email chưa đúng, bạn xem lại giúp mình.' : 'Máy chủ đang lỗi nên chưa ghi được. Bạn thử lại sau ít phút nhé.');
          bi.classList.add('da-gui'); em.value = '';
          bao('wl-ok', d.duplicate ? 'Email này đăng ký mục này từ trước rồi, nên lần này không có thư mới.' : 'Mình nhận được rồi. Bạn nhớ xem cả thư mục Spam nhé.');
        })
        .catch(() => bao('wl-loi', 'Chưa gửi được. Bạn kiểm tra mạng rồi bấm lại nhé.'))
        .finally(() => { clearTimeout(cho); nut.disabled = false; nut.textContent = goc_; });
    });
  });

  /* ---------- menu điện thoại ---------- */
  const nutMenu = $('.mo-menu'), menu = $('#links');
  function datMenu(x) { menu.classList.toggle('mo-ra', x); nutMenu.setAttribute('aria-expanded', String(x)); nutMenu.setAttribute('aria-label', x ? 'Đóng danh mục' : 'Mở danh mục'); }
  nutMenu.addEventListener('click', () => datMenu(!menu.classList.contains('mo-ra')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('mo-ra')) { datMenu(false); nutMenu.focus(); } });

  /* ---------- mở màn ---------- */
  let sanSang = false;
  (async () => {
    if (dung) datDung(true);
    CUA.do_(); ROI.canh();
    let kip = false;                     // mạng chậm thì kẻ chữ bằng phông máy trước, phông tới sau thì kẻ lại
    const phong = Promise.all([document.fonts.load('900 100px Phudu', 'AI LÀM ĐƯỢC GÌ'), document.fonts.load('700 16px "Be Vietnam Pro"', 'Đẩy')]).then(() => { kip = true; }, () => {});
    const nen = tho ? tho.san(['tiem', 'da', 'tuong']) : null;
    await Promise.race([phong, new Promise(r => setTimeout(r, 2500))]); const kipLucDau = kip;
    await CUA.dungMay();
    CUA.moDau();
    if (!kipLucDau) phong.then(() => { if (kip) CUA.keLai(); });
    if (nen) { await nen; sanSang = true; nenTiem(); }
    goc.classList.add('xong'); baoXong();
  })();

  window.LYNX = { CUA, ROI, BANG, CONG, NHA };
})();
