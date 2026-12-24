import { TIEM, DAI, VIEC, COMBO, CHON_SAN, TINH_THEO, KHONG_CAT, ANH, TOC, BUOC, TIEM_ANH, NGUON } from './tiem.js?v=3';
const $ = s => document.querySelector(s), it = matchMedia('(prefers-reduced-motion:reduce)');
document.querySelectorAll('[data-tiem]').forEach(e => e.textContent = TIEM[e.dataset.tiem]);
document.querySelectorAll('[data-goi]').forEach(e => e.href = 'tel:' + TIEM.dienThoai.replace(/\D/g, ''));
const TREN = DAI[0].y - .012, DUOI = ANH.duoi;
const tien = n => (n * 1000).toLocaleString('vi-VN') + ' đ';
const tai = async u => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = u; await i.decode(); return i; };

/* ---- việc làm và giá ---- */
const chon = new Set(CHON_SAN);
function gia(i) {
  const du = COMBO.gom.every(v => chon.has(v)), ds = VIEC.filter(v => chon.has(v.id));
  return { du, ds, phut: ds.reduce((a, v) => a + v.phut[i], 0), tien: ds.reduce((a, v) => a + (du && COMBO.gom.includes(v.id) ? 0 : v.gia[i]), du ? COMBO.gia[i] : 0) };
}
const nutViec = [];   // cùng một việc có nút ở màn đầu và ở bảng giá, bấm chỗ nào cũng như nhau
function themViec(cha, v) { const b = document.createElement('button'); b.type = 'button'; b.textContent = v.ten; cha.append(b); nutViec.push([b, v.id]);
  b.onclick = () => { if (chon.has(v.id)) { if (chon.size > 1) chon.delete(v.id); } else chon.add(v.id); hien(); }; }
VIEC.forEach(v => themViec($('#viec'), v));
/* ---- độ dài ---- */
const nut = DAI.map(m => {
  const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.style.top = m.y * 100 + '%';
  b.innerHTML = `<b>${m.ten} <small>${m.cho}</small></b><span></span>`; b.onclick = () => toi(m.y); li.append(b); $('#muc').append(li); return b;
});
let y = DAI[1].y, dich = 0, roi = null;
const cm = () => Math.max(1, Math.round((ANH.duoi - y) * ANH.cm)), muc = () => DAI.find(m => y <= m.toi) || DAI.at(-1);
/* Tóc dài chừng 1 tới 1,25 cm mỗi tháng, nên n cm mất từ n/1,25 tới n tháng. */
function nuoi(n) {
  const it = Math.round(n / 1.25), nh = n;
  if (nh <= 11) return it === nh ? `chừng ${nh} tháng` : `chừng ${it} tới ${nh} tháng`;
  if (nh <= 14) return 'chừng 1 năm';
  if (nh <= 18) return 'hơn 1 năm';
  if (nh <= 22) return 'chừng 1 năm rưỡi';
  if (nh <= 27) return 'chừng 1 năm rưỡi tới 2 năm';
  return nh < 30 ? 'chừng 2 năm' : `hơn ${Math.floor(it / 12)} năm`;
}

/* ---- ảnh: dưới vạch thì hiện áo thay cho tóc, mép cắt lởm chởm như đầu tóc thật ---- */
const [goc, ao] = await Promise.all([...(matchMedia('(max-width:860px)').matches ? [ANH.gocNho, ANH.aoNho] : [ANH.goc, ANH.ao]).map(tai)]);
const cv = $('#toc'), c = cv.getContext('2d'), W = cv.width = goc.naturalWidth, H = cv.height = goc.naturalHeight, S = W / 1280;
const [ax, ay, aw, ah] = ANH.aoO.map((v, i) => Math.round(v * (i % 2 ? H : W)));
const cot = Math.max(1, Math.round(S)), le = [];
/* Đuôi tóc: từng lọn nhỏ, giữa lọn dài hơn hai bên, lọn này so le với lọn kia. */
{ let r = 7; const ng = () => (r = r * 16807 % 2147483647) / 2147483647; let nen = 0;
  while (le.length * cot < aw) { const rong = (4 + ng() * 11) * S / cot, dai = 3 + ng() ** 1.6 * 15, lech = .3 + ng() * .4; nen = nen * .7 + (ng() - .5) * 4;
    for (let i = 0; i < rong; i++) { const u = i / rong, d = u < lech ? (lech - u) / lech : (u - lech) / (1 - lech); le.push((nen + dai * (1 - d ** 1.4) - ng() * 2.5) * S); } } }
/* Bóng mái tóc đổ xuống áo, đậm sát đuôi tóc rồi tan dần. */
const bong = document.createElement('canvas'); bong.width = Math.round(420 * S); bong.height = Math.round(58 * S);
{ const b = bong.getContext('2d'), d = b.createLinearGradient(0, 0, 0, bong.height); [[0, .8], [.3, .55], [.65, .18], [1, 0]].forEach(([k, a]) => d.addColorStop(k, `rgba(6,6,10,${a})`)); b.fillStyle = d; b.fillRect(0, 0, bong.width, bong.height);
  const n = b.createLinearGradient(0, 0, bong.width, 0); [[0, 0], [.1, 1], [.92, 1], [1, 0]].forEach(([k, a]) => n.addColorStop(k, `rgba(0,0,0,${a})`)); b.globalCompositeOperation = 'destination-in'; b.fillStyle = n; b.fillRect(0, 0, bong.width, bong.height); }
function ve() {
  c.drawImage(goc, 0, 0);
  if (y < DUOI - .004) {
    const v = y * H;
    const t0 = Math.max(ay, v - 12 * S), n0 = ay + ah - t0; if (n0 > 0) c.drawImage(ao, 0, t0 - ay, aw, n0, ax, t0, aw, n0);
    c.drawImage(bong, 492 * S + (v / S - 420) * .05 * S, v - 2 * S);
    const tran = Math.min(1, (DUOI - y) / .03);   // gần đuôi thật thì tóc cắt ít, đừng kéo tóc quá đuôi
    for (let i = 0, x = 0; x < aw; x += cot, i++) { const n = v + le[i] * tran - t0; if (n > 0) c.drawImage(goc, ax + x, t0, cot, n, ax + x, t0, cot, n); }
  }
  if (roi) { const { tu, den, p } = roi, n = (den - tu) * H; c.save(); c.globalAlpha = 1 - p; c.drawImage(goc, ax + 54 * S, tu * H, aw - 112 * S, n, ax + 54 * S, tu * H + p * p * H * .3, aw - 112 * S, n); c.restore(); }
}
const vach = $('#vach'), nam = $('#nam'), anh = $('#anh'), chot = document.querySelector('.chot');
/* Mỗi dòng độ dài nằm ở mức của nó. Kéo vạch tới gần thì dòng trên, dòng dưới dạt ra, chừa chỗ cho dòng đang chọn và khối giá.
   day: mép dưới từng dòng, cao: chiều cao từng dòng, i: dòng đang chọn, khoi: mép dưới khối giá. */
function xepHang(day, cao, i, khoi) {
  const r = [...day];
  for (let j = i - 1; j >= 0; j--) r[j] = Math.min(r[j], r[j + 1] - cao[j + 1]);
  for (let j = i + 1, tren = khoi; j < r.length; tren = r[j++]) r[j] = Math.max(r[j], tren + cao[j]);
  return r;
}
function hien() {
  const m = muc(), g = gia(DAI.indexOf(m)), n = cm(), cao = anh.clientHeight, co = chon.has('cat'); ve();
  vach.style.top = y * cao + 'px'; vach.classList.toggle('mo', !co);
  nutViec.forEach(([b, id]) => b.setAttribute('aria-pressed', chon.has(id))); veBang(m, g);
  const kt = cv.getBoundingClientRect(), ka = anh.getBoundingClientRect(); vach.style.setProperty('--t1', kt.left - ka.left + kt.width * .39 + 'px'); vach.style.setProperty('--t2', kt.left - ka.left + kt.width * .705 + 'px');
  nut.forEach((b, i) => { const on = DAI[i] === m; b.lastChild.textContent = tien(gia(i).tien); b.setAttribute('aria-pressed', on); });
  $('#cm').innerHTML = co ? `Cắt chừng ${n} cm<small>Nuôi lại ${nuoi(n)}</small>` : 'Tóc dài tới đây<small>Kéo vạch cho khớp tóc bạn</small>'; $('#tin').innerHTML = `${g.du ? 'Trọn bộ, chừng' : 'Chừng'} ${Math.floor(g.phut / 60) ? Math.floor(g.phut / 60) + ' giờ ' : ''}${g.phut % 60 ? g.phut % 60 + ' phút' : ''}.<br>${co ? TINH_THEO : KHONG_CAT}`;
  const caoKhoi = chot.offsetHeight, tren = Math.min(y * cao + 4, $('#dau').clientHeight - Math.max(74, caoKhoi + 8)); chot.style.top = tren + 'px'; chot.classList.toggle('sat', tren + 6 < y * cao);   // vạch xuống sát đáy thì khối giá dừng lại, dòng đang chọn nhích lên theo
  const hang = xepHang(DAI.map(d => d === m ? Math.min(y * cao, tren + 6) : d.y * cao), nut.map(b => b.offsetHeight), DAI.indexOf(m), tren + caoKhoi); nut.forEach((b, i) => b.style.top = hang[i] + 'px');
  $('#noi').classList.toggle('khuat', chot.getBoundingClientRect().bottom > $('#noi').getBoundingClientRect().top);   // kéo xuống thấp thì khối giá chạm dòng giờ mở cửa, ẩn dòng giờ đi
  nam.setAttribute('aria-valuemin', 1); nam.setAttribute('aria-valuemax', Math.round((ANH.duoi - TREN) * ANH.cm)); nam.setAttribute('aria-valuenow', n); nam.setAttribute('aria-valuetext', `${m.ten}, ${co ? `cắt chừng ${n} cm` : 'không cắt'}, ${tien(g.tien)}`);
}
$('#muc').addEventListener('transitionend', hien);   // chữ dòng đang chọn lớn dần, lớn xong thì xếp lại theo chiều cao thật
const kep = v => Math.min(.9, Math.max(TREN, v));
/* Bấm một mức: vạch chạy tới, phần tóc cắt đi rơi xuống. */
function toi(v) {
  cancelAnimationFrame(dich); const tu = y, dau = performance.now(); if (it.matches) { y = v; roi = null; hien(); return; }
  const b = t => { const p = Math.min(1, (t - dau) / 420), e = 1 - (1 - p) ** 3; y = tu + (v - tu) * e;
    if (v < tu) { const q = Math.min(1, Math.max(0, (t - dau - 160) / 620)); roi = q < 1 ? { tu: v, den: tu, p: q } : null; } else roi = null;
    hien(); if (p < 1 || roi) dich = requestAnimationFrame(b); };
  dich = requestAnimationFrame(b);
}
/* ---- kéo ---- */
let keo = null, cho = 0;
const di = e => { if (keo === null) return; y = kep((e.clientY - anh.getBoundingClientRect().top - keo) / anh.clientHeight); cho ||= requestAnimationFrame(() => { cho = 0; hien(); }); };
const bat = lech => e => { if (e.button) return; cancelAnimationFrame(dich); roi = null; keo = lech ? e.clientY - anh.getBoundingClientRect().top - y * anh.clientHeight : 0; e.currentTarget.setPointerCapture(e.pointerId); di(e); };
nam.addEventListener('pointerdown', bat(true));
anh.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') bat(false)(e); });   // chạm thì để trang cuộn, chỉ nút tròn mới kéo
for (const el of [nam, anh]) { el.addEventListener('pointermove', di); for (const s of ['pointerup', 'pointercancel']) el.addEventListener(s, () => keo = null); }
nam.addEventListener('keydown', e => {
  const i = DAI.indexOf(muc()), d = { ArrowUp: -1 / ANH.cm, ArrowRight: -1 / ANH.cm, ArrowDown: 1 / ANH.cm, ArrowLeft: 1 / ANH.cm }[e.key];
  if (d) y = kep(y + d); else if (e.key === 'PageUp') return e.preventDefault(), toi(DAI[Math.max(0, i - 1)].y); else if (e.key === 'PageDown') return e.preventDefault(), toi(DAI[Math.min(2, i + 1)].y);
  else if (e.key === 'Home') y = kep(1); else if (e.key === 'End') y = TREN; else return; e.preventDefault(); hien();
});
const chep = async () => {
  const m = muc(), g = gia(DAI.indexOf(m)), loi = `Chào tiệm ${TIEM.ten}, mình muốn ${g.ds.map(v => v.ten.toLowerCase()).join(', ')}. Tóc để ${m.cho}${chon.has('cat') ? `, cắt bớt chừng ${cm()} cm` : ''}. Trên trang ghi ${tien(g.tien)} cho tóc ${m.ten.toLowerCase()}. Tiệm xem giúp mình và còn giờ nào trống ạ?`;
  let duoc = true; try { await navigator.clipboard.writeText(loi); } catch { duoc = false; }
  $('#hop-loi').textContent = duoc ? 'Đã chép lời nhắn. Bạn mở Zalo của tiệm rồi dán vào.' : 'Máy chưa cho chép tự động. Bạn giữ vào đoạn dưới để chép.';
  $('#thu').value = loi; $('#hop').showModal();
};
document.querySelectorAll('[data-chep]').forEach(b => b.onclick = chep);
$('#dong').onclick = () => $('#hop').close(); if (TIEM.zalo) { $('#mo-zalo').href = TIEM.zalo; $('#mo-zalo').hidden = false; }

/* ---- bảng giá ---- */
const dauCot = DAI.map(d => { const th = document.createElement('th'), b = document.createElement('button'); th.scope = 'col'; b.type = 'button'; b.innerHTML = `${d.ten}<small>${d.cho}</small>`; b.onclick = () => toi(d.y); th.append(b); $('#cot').append(th); return b; });
const o = []; const hangGia = (ten, gia, id) => { const tr = document.createElement('tr'), th = document.createElement('th'); th.scope = 'row'; id ? themViec(th, VIEC.find(v => v.id === id)) : th.textContent = ten; tr.append(th);
  gia.forEach((g, i) => { const td = document.createElement('td'); td.textContent = g.toLocaleString('vi-VN'); tr.append(td); o.push([td, i, id]); }); $('#dong-gia').append(tr); };
VIEC.forEach(v => hangGia(v.ten, v.gia, v.id)); hangGia('Trọn bộ ' + COMBO.gom.map(i => VIEC.find(v => v.id === i).ten.toLowerCase()).join(', '), COMBO.gia);
let congCu = '';
function veBang(m, g) {
  const i = DAI.indexOf(m); dauCot.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  o.forEach(([td, j, id]) => td.className = j !== i ? '' : (id ? chon.has(id) && !(g.du && COMBO.gom.includes(id)) : g.du) ? 'cot lay' : 'cot');
  /* Dòng này được đọc lên khi đổi, nên kéo vạch mà giá chưa đổi thì không ghi lại. */
  const cong = `${g.du ? 'Trọn bộ ' : ''}${g.ds.map(v => v.ten.toLowerCase()).join(', ')}, tóc ${m.ten.toLowerCase()}<b>${tien(g.tien)}</b>`; if (cong !== congCu) $('#cong').innerHTML = congCu = cong;
}

/* ---- ba mái tóc: vạch đi xuống tới đâu, tóc thả ra tới đó ---- */
const mai = TOC.map(t => {
  const d = DAI.find(x => x.id === t.dai), i = DAI.indexOf(d), a = document.createElement('article'), ds = VIEC.filter(v => t.viec.includes(v.id));
  a.className = d.id; a.innerHTML = `<div class="dai"><img src="${t.anh}" alt="${t.alt}" loading="lazy" decoding="async"></div><div class="duoi"><h3>${d.ten}</h3><p>${t.loi}</p><p class="gia">${ds.map(v => v.ten).join(', ').replace(/, (.)/g, (_, c) => ', ' + c.toLowerCase())}: ${tien(ds.reduce((s, v) => s + v.gia[i], 0))}</p><button type="button">Thử độ dài này</button></div>`;
  a.querySelector('button').setAttribute('aria-label', `Thử độ dài ${d.ten.toLowerCase()}`);
  a.querySelector('button').onclick = () => { chon.clear(); t.viec.forEach(v => chon.add(v)); hien(); scrollTo({ top: 0, behavior: it.matches ? 'auto' : 'smooth' }); nam.focus({ preventScroll: true }); setTimeout(() => toi(d.y), it.matches ? 0 : 500); };
  $('#ba').append(a); return a;
});
/* ---- các bước: vào tầm nhìn thì tự chạy hết ba ảnh một lần, ảnh trước bị cắt từ dưới lên để lộ ảnh sau. Bấm bước nào thì xem bước đó ---- */
$('#san').innerHTML = BUOC.map((b, i) => `<img src="${b.anh}" alt="${b.alt}" loading="lazy" decoding="async"${i ? '' : ' class="nay"'}>`).join('') + '<i aria-hidden="true"></i>';
$('#chu').innerHTML = BUOC.map((b, i) => `<li><img src="${b.anh}" alt="${b.alt}" loading="lazy" decoding="async"><button type="button" aria-pressed="${!i}"><b>${b.ten}</b><span>${b.loi}</span></button></li>`).join('');
const anhBuoc = [...$('#san').querySelectorAll('img')], nutBuoc = [...$('#chu').querySelectorAll('button')], duong = $('#san i'), em = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
let nay = 0, hen = 0, catAnh = 0;
function sang(k) {
  if (k === nay) return; cancelAnimationFrame(catAnh); anhBuoc.forEach((a, i) => { a.className = i === nay ? 'truoc' : i === k ? 'nay' : ''; a.style.clipPath = ''; });
  const cu = anhBuoc[nay], dau = performance.now(); nay = k; nutBuoc.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  const b = t => { const p = Math.min(1, Math.max(0, (t - dau) / 850)), e = em(p); cu.style.clipPath = `inset(0 0 ${e * 100}% 0)`; duong.style.cssText = `transform:translateY(${(1 - e) * $('#san').clientHeight}px);opacity:${p < 1 ? 1 : 0}`; if (p < 1) catAnh = requestAnimationFrame(b); else { cu.className = ''; cu.style.clipPath = ''; } };
  catAnh = requestAnimationFrame(b);
}
let daChay = false;
nutBuoc.forEach((b, i) => { b.onclick = () => { clearTimeout(hen); daChay = true; sang(i); }; if (it.matches) b.tabIndex = -1; });
const tiep = () => { if (nay < BUOC.length - 1) { sang(nay + 1); hen = setTimeout(tiep, 2300); } };
$('#anh-tiem').src = TIEM_ANH.anh; $('#anh-tiem').alt = TIEM_ANH.alt;
$('#gio').innerHTML = TIEM.gioMo.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
$('#nguon').innerHTML = 'Ảnh từ Pixabay, đã cắt và chỉnh: ' + NGUON.map(([m, t]) => `<a href="https://pixabay.com/photos/${m}/">${t}, ảnh ${m}</a>`).join(', ') + '. Ảnh không theo giấy phép của mã nguồn, đừng tách ra dùng riêng.';

/* Vào tầm nhìn thì vạch tự chạy xuống trong hơn một giây, tóc thả ra theo, một lần. */
let daTha = it.matches;
function tha() {
  if (daTha) return; daTha = true; const dai = mai.map(a => a.firstChild.offsetHeight), het = Math.max(...dai), dau = performance.now(), soi = $('#soi');
  const b = t => { const p = Math.min(1, Math.max(0, (t - dau) / 1300)), xa = het * (1 - (1 - p) ** 2);
    mai.forEach((a, i) => { a.style.setProperty('--cat', Math.max(0, dai[i] - xa) + 'px'); a.classList.toggle('xong', xa >= dai[i] - 1); }); soi.style.cssText = `transform:translateY(${xa}px);opacity:${p < 1 ? 1 : 0}`; if (p < 1) requestAnimationFrame(b); };
  requestAnimationFrame(b);
}
const khi = (e, ty, lam) => { const q = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { q.disconnect(); lam(); } }, ty); q.observe(e); };
khi($('#ba'), { rootMargin: '0px 0px -30% 0px' }, tha);
khi($('#san'), { threshold: .5 }, () => { if (!daChay && !it.matches) { daChay = true; hen = setTimeout(tiep, 1500); } });
document.documentElement.classList.toggle('dong', !it.matches); it.addEventListener('change', () => document.documentElement.classList.toggle('dong', !it.matches));
addEventListener('resize', hien);
/* Mở trang: tóc còn dài, vạch tự cắt lên mức vừa một lần để khách hiểu cách dùng. Khách chạm vào trước thì thôi. */
if (it.matches) hien(); else {
  y = DAI.at(-1).y; hien(); const mo = setTimeout(() => toi(DAI[1].y), 900), thoi = () => clearTimeout(mo);
  for (const s of ['pointerdown', 'keydown']) $('#dau').addEventListener(s, thoi, { once: true, capture: true });
}
