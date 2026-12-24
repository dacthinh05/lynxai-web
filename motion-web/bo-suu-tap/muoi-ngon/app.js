import { TIEM, NEN, SON, KEM, NGON, PHOI_MAU, MAU, LUC_DAU, ANH_TAY, BO, BUOC, NGUON } from './tiem.js';
const $ = s => document.querySelector(s), it = matchMedia('(prefers-reduced-motion:reduce)');
const KHUNG = await fetch('anh/mong.json').then(r => r.json());
const theo = Object.fromEntries(MAU.map(m => [m.id, m]));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const sang = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };

document.querySelectorAll('[data-tiem]').forEach(e => e.textContent = TIEM[e.dataset.tiem]);
document.querySelectorAll('[data-goi]').forEach(e => e.href = 'tel:' + TIEM.dienThoai.replace(/\D/g, ''));

let loai = SON[0], nen = NEN[0], viec = null; const dong = [];
/* ---- sơn móng trên ảnh ---- */
const cv = $('#son'), ctx = cv.getContext('2d'), mong = KHUNG.map((k, i) => ({ k, mau: LUC_DAU[i], them: new Set(), cu: null, t: 1 }));
const lop = new Image(); lop.src = innerWidth <= 760 ? ANH_TAY.mongNho : ANH_TAY.mong; await lop.decode();
const W = cv.width = lop.naturalWidth, H = cv.height = lop.naturalHeight;
const tam = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }); tam.drawImage(lop, 0, 0);
for (const m of mong) { const [x, y, w, h] = m.k; m.o = [Math.floor(x * W) - 3, Math.floor(y * H) - 3, Math.ceil(w * W) + 6, Math.ceil(h * H) + 6]; m.goc = tam.getImageData(...m.o); m.kho = {}; }

/* Màu mới nhân với độ sáng thật của móng, rồi trả lại vệt bóng đèn trong ảnh. */
function tam1(m, id) {
  const khoa = loai.id + id; if (m.kho[khoa]) return m.kho[khoa];
  const [, , w, h] = m.o, s = m.goc.data, c = rgb(theo[id].ma).map(v => loai.id === 'thach' ? v * .8 + 51 : v), ra = new ImageData(w, h), d = ra.data;
  for (let i = 0; i < s.length; i += 4) {
    const l = s[i] / 200; let b = s[i + 1] / 255 * .9;
    if (loai.id === 'nhu' && Math.random() < .16) b = Math.max(b, Math.random() * .75);
    if (loai.id === 'meo') { const q = i / 4, u = (q % w) / w - .5 + ((q / w | 0) / h - .5) * .7; b = Math.max(b, .62 * Math.exp(-(u * u) / .006)); }
    for (let k = 0; k < 3; k++) { const v = Math.min(255, c[k] * l + 10 * l); d[i + k] = v + (255 - v) * b; }
    d[i + 3] = s[i + 3];
  }
  const o = new OffscreenCanvas(w, h); o.getContext('2d').putImageData(ra, 0, 0); return m.kho[khoa] = o;
}
function ve(m) {
  const [x, y, w, h] = m.o; ctx.clearRect(x, y, w, h);
  if (m.cu) ctx.drawImage(tam1(m, m.cu), x, y);
  if (m.t >= 1) { ctx.clearRect(x, y, w, h); ctx.drawImage(tam1(m, m.mau), x, y); return; }
  const cx = x + w / 2, cy = y + h / 2, goc = Math.atan2(cy + H * .1, cx - W / 2) - Math.PI / 2, R = Math.hypot(w, h);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(goc); ctx.beginPath();
  [[-R / 9, 0], [-R / 2, .3], [R / 9, .5]].forEach(([l, tre], i) => { const p = Math.min(1, Math.max(0, (m.t - tre) / .5)); ctx.rect(l, -R / 2, i ? R * .4 : R * .23, R * p); });
  ctx.clip(); ctx.rotate(-goc); ctx.translate(-cx, -cy); ctx.drawImage(tam1(m, m.mau), x, y); ctx.restore();
}
let chay = 0;
function vong(luc) {
  let con = false;
  for (const m of mong) if (m.t < 1) { m.dau ??= luc + (m.tre || 0); m.t = Math.min(1, Math.max(0, (luc - m.dau) / 520)); ve(m); if (m.t < 1) con = true; else { m.cu = null; m.dau = undefined; } }
  chay = con ? requestAnimationFrame(vong) : 0;
}
function son(i, id, tre = 0) {
  const m = mong[i]; if (m.mau === id && m.t >= 1) return;
  m.cu = m.mau; m.mau = id; m.tre = tre; m.dau = undefined; m.t = it.matches ? 1 : 0; ve(m); if (!chay && m.t < 1) chay = requestAnimationFrame(vong);
  nhan(i);
}
mong.forEach(ve);

/* ---- nút trên từng móng ---- */
const nut = KHUNG.map(([x, y, w, h], i) => {
  const b = document.createElement('button'); b.type = 'button';
  b.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`;
  b.onclick = () => { if (viec) { const t = mong[i].them; t.has(viec.id) ? t.delete(viec.id) : t.add(viec.id); dau(i); nhan(i); } else son(i, dang); tinh(); }; $('#nut').append(b); return b;
});
const nhan = i => nut[i].setAttribute('aria-label', [`Móng ${i + 1} từ trái sang`, theo[mong[i].mau].ten, ...NGON.filter(n => mong[i].them.has(n.id)).map(n => n.ten)].join(', '));
/* Ký hiệu để khách nhớ ngón nào có đá, ngón nào vẽ. Đây là dấu ghi chú, không phải ảnh đá thật. */
const dau = i => nut[i].innerHTML = (mong[i].them.has('da') ? '<i class="da"></i>' : '') + (mong[i].them.has('ve') ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10c-5-9 5-9 0 0c9-5 9 5 0 0c5 9-5 9 0 0c-9 5-9-5 0 0" fill="none" stroke="#fff" stroke-width="1.6"/></svg>' : '');
nut.forEach((_, i) => nhan(i));

/* ---- khay màu ---- */
let dang = 'man';
const o = MAU.map((m, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', m.ten); b.style.setProperty('--m', m.ma);
  b.onclick = () => chon(m.id);
  b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const j = (i + d + MAU.length) % MAU.length; chon(MAU[j].id); o[j].focus(); } };
  $('#mau').append(b); return b;
});
function chon(id, dauTien) {
  const g = document.documentElement.style, k = $('#khay'), l = k.querySelector('.lop'), m = theo[id];
  k.style.setProperty('--cu', theo[dang].ma); dang = id;
  const toi = sang(m.ma) > .3; g.setProperty('--son', m.ma); g.setProperty('--tren', toi ? '#1b181d' : '#fff'); g.setProperty('--nguoc', toi ? '#fff' : '#1b181d');
  if (!dauTien) { $('#viec').firstChild.click(); l.classList.remove('quet'); void l.offsetWidth; l.classList.add('quet'); }
  o.forEach((b, i) => { const c = MAU[i].id === id; b.setAttribute('aria-checked', c); b.tabIndex = c ? 0 : -1; }); $('#ten-mau').textContent = m.ten;
}
$('#ca-muoi').onclick = () => { mong.forEach((_, i) => son(i, dang, i * 55)); tinh(); };

/* ---- giá và lời nhắn ---- */
const tien = n => (n * 1000).toLocaleString('vi-VN') + ' đ';
const kem = new Set(KEM.filter(k => k.san).map(k => k.id));
function ket() {
  const n = new Set(mong.map(m => m.mau)).size, bo = [nen, loai, ...KEM.filter(k => kem.has(k.id))], ngon = NGON.map(g => ({ ...g, o: mong.flatMap((m, i) => m.them.has(g.id) ? [i + 1] : []) })).filter(g => g.o.length);
  return { n, bo, ngon, gia: bo.reduce((a, b) => a + b.gia, 0) + (n > 1 ? PHOI_MAU : 0) + ngon.reduce((a, g) => a + g.gia * g.o.length, 0), phut: bo.reduce((a, b) => a + b.phut, 0) + ngon.reduce((a, g) => a + g.phut * g.o.length, 0) };
}
const lau = p => { p = Math.ceil(p / 5) * 5; return [p >= 60 ? `${p / 60 | 0} giờ` : '', p % 60 ? `${p % 60} phút` : ''].filter(Boolean).join(' '); };
function tinh() { const k = ket(); document.querySelectorAll('.gia').forEach(e => e.innerHTML = `Chừng ${lau(k.phut)}<b>${tien(k.gia)}</b>`);
  $('#nen').value = nen.id; $('#son-loai').value = loai.id; $('#kem').querySelectorAll('input').forEach((x, i) => x.checked = kem.has(KEM[i].id));
  dong.forEach(d => d.b.setAttribute('aria-pressed', d.on())); }
const the = (cha, ds, ghi) => ds.forEach(x => $(cha).add(new Option(x.gia ? `${x.ten}, ${ghi}${x.gia}k` : x.ten, x.id)));
the('#nen', NEN, '+'); the('#son-loai', SON, '');
const datNen = id => { nen = NEN.find(x => x.id === id); tinh(); }, datSon = id => { loai = SON.find(x => x.id === id); mong.forEach(m => { m.t = 1; ve(m); }); tinh(); };
const datKem = id => { kem.has(id) ? kem.delete(id) : kem.add(id); tinh(); };
$('#nen').onchange = e => datNen(e.target.value); $('#son-loai').onchange = e => datSon(e.target.value);
[null, ...NGON].forEach(g => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = g ? `${g.ten} <small>${g.gia}k/ngón</small>` : 'Sơn màu'; b.setAttribute('aria-pressed', !g);
  b.onclick = () => { viec = g; [...$('#viec').children].forEach(x => x.setAttribute('aria-pressed', x === b)); }; $('#viec').append(b); });
KEM.forEach(k => { const l = document.createElement('label'); l.innerHTML = `<input type="checkbox"${k.san ? ' checked' : ''}>${k.ten}, ${k.gia}k`; l.firstChild.onchange = () => datKem(k.id); $('#kem').append(l); });
const chep = async () => {
  const k = ket(), nhom = {}; mong.forEach((m, i) => (nhom[m.mau] ??= []).push(i + 1));
  const ds = Object.entries(nhom).map(([id, a]) => a.length === 10 ? `cả mười móng ${theo[id].ten.toLowerCase()}` : `${theo[id].ten.toLowerCase()} móng ${a.join(', ')}`).join('; ');
  const lam = [nen.gia ? nen.ten.toLowerCase() : '', `sơn ${loai.ten.toLowerCase()}`, ...KEM.filter(x => kem.has(x.id)).map(x => x.ten.toLowerCase())].filter(Boolean).join(', ');
  const tt = k.ngon.map(g => ` ${g.ten} móng ${g.o.join(', ')}.`).join('');
  const loi = `Chào tiệm ${TIEM.ten}, mình muốn làm: ${lam}. Màu, đếm móng từ trái sang: ${ds}.${tt} Trên trang tính ${tien(k.gia)}, chừng ${lau(k.phut)}. Tiệm còn giờ nào trống ạ?`;
  let duoc = true; try { await navigator.clipboard.writeText(loi); } catch { duoc = false; }
  $('#hop-loi').textContent = duoc ? 'Đã chép lời nhắn. Bạn mở Zalo của tiệm rồi dán vào.' : 'Máy chưa cho chép tự động. Bạn giữ vào đoạn dưới để chép.';
  $('#thu').value = loi; $('#hop').showModal();
};
document.querySelectorAll('[data-chep]').forEach(b => b.onclick = chep);
$('#dong').onclick = () => $('#hop').close(); if (TIEM.zalo) { $('#mo-zalo').href = TIEM.zalo; $('#mo-zalo').hidden = false; }

/* ---- bảng giá: mỗi dòng là một nút, bấm là đổi luôn bộ đang chọn ---- */
[['Nền móng, cả bộ', NEN, '+', x => nen === x, x => datNen(x.id)], ['Loại sơn, cả bộ', SON, '', x => loai === x, x => datSon(x.id)],
 ['Làm thêm, một lần', KEM, '+', x => kem.has(x.id), x => datKem(x.id)]].forEach(([t, ds, dau, on, bam]) => {
  const d = document.createElement('div'); d.innerHTML = `<h3>${t}</h3>`; ds.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${x.ten}</span><span>${x.gia ? dau + tien(x.gia) : 'không cộng'}</span>`; b.onclick = () => bam(x); d.append(b); dong.push({ b, on: () => on(x) }); }); $('#cot').append(d); });
{ const d = document.createElement('div'); d.innerHTML = `<h3>Trang trí</h3>${NGON.map(n => `<p><span>${n.ten}</span><span>${tien(n.gia)} một ngón</span></p>`).join('')}<p><span>Phối từ hai màu</span><span>+${tien(PHOI_MAU)} cả bộ</span></p><a href="#h">Lên ảnh tay để chọn ngón</a>`; $('#cot').append(d); }

/* ---- bộ làm sẵn ---- */
const mauBo = b => Array.isArray(b.mau) ? b.mau : Array(10).fill(b.mau);
function giaBo(b) { const n = NEN.find(x => x.id === b.nen), s = SON.find(x => x.id === b.son); return n.gia + s.gia + KEM.filter(k => k.san).reduce((a, k) => a + k.gia, 0) + (new Set(mauBo(b)).size > 1 ? PHOI_MAU : 0) + NGON.reduce((a, g) => a + g.gia * (b[g.id]?.length || 0), 0); }
function layBo(b) {
  nen = NEN.find(x => x.id === b.nen); loai = SON.find(x => x.id === b.son); kem.clear(); KEM.forEach(k => k.san && kem.add(k.id));
  mong.forEach((m, i) => { m.them = new Set(NGON.filter(g => b[g.id]?.includes(i + 1)).map(g => g.id)); dau(i); m.t = 1; ve(m); son(i, mauBo(b)[i], 350 + i * 55); nhan(i); });
  chon(mauBo(b)[0]); tinh(); scrollTo({ top: 0, behavior: it.matches ? 'auto' : 'smooth' }); nut[0].focus({ preventScroll: true });
}
const the5 = BO.map(b => {
  const n = NEN.find(x => x.id === b.nen), s = SON.find(x => x.id === b.son), a = document.createElement('article');
  const gom = [n.gia ? n.ten : '', s.ten, ...KEM.filter(k => k.san).map(k => k.ten), ...NGON.filter(g => b[g.id]).map(g => `${g.ten.toLowerCase()} ${b[g.id].length} ngón`)].filter(Boolean).map((t, i) => i ? t[0].toLowerCase() + t.slice(1) : t).join(', ');
  a.innerHTML = `<img src="${b.anh}" alt="${b.alt}" decoding="async"><h3>${b.ten}</h3><p>${gom}</p><p class="tien">${tien(giaBo(b))}</p><button type="button">Sơn thử bộ này</button>`;
  a.style.setProperty('--m', theo[mauBo(b)[0]].ma); a.lastChild.onclick = () => layBo(b); a.lastChild.setAttribute('aria-label', `Sơn thử bộ ${b.ten}`); $('#hang').append(a); return a;
});
/* ---- các bước ---- */
const buoc = BUOC.map(b => {
  const p = b.phut === 'son' ? `${Math.min(...SON.map(s => s.phut))} tới ${Math.max(...SON.map(s => s.phut))} phút` : b.phut ? `${KEM.find(k => k.id === b.phut).phut} phút` : '';
  const d = document.createElement('div'); d.className = 'mot'; d.innerHTML = `<img src="${b.anh}" alt="${b.alt}" loading="lazy" decoding="async"><div><h3>${b.ten}</h3><p>${b.loi}</p>${p ? `<p class="phut">Chừng ${p}</p>` : ''}</div>`; $('#buoc').append(d); return d;
});
$('#gio').innerHTML = TIEM.gioMo.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
$('#nguon').innerHTML = 'Ảnh từ Pixabay, đã cắt và chỉnh màu: ' + NGUON.map(([m, t]) => `<a href="https://pixabay.com/photos/${m}/">${t}, ảnh ${m}</a>`).join(', ') + '. Ảnh không theo giấy phép của mã nguồn, đừng tách ra dùng riêng.';

/* ---- ảnh các bước: vào tầm nhìn thì ba nét cọ tự quét, một lần ---- */
const thay = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('hien'); thay.unobserve(e.target); } }), { threshold: .25 });
buoc.forEach(d => thay.observe(d.firstChild));

/* ---- hàng bộ mẫu tự trôi, nối vòng. Rê chuột, chạm, hay đang chọn bằng phím thì dừng; kéo tay được ---- */
const khungBo = $('.ghim'), hang = $('#hang'), nutTroi = $('#troi'), TOC_DO = 34;   // điểm ảnh mỗi giây
const ban = [0, 1].flatMap(() => the5.map((a, i) => { const c = a.cloneNode(true); c.setAttribute('aria-hidden', 'true'); const b = c.lastChild; b.tabIndex = -1; b.onclick = () => layBo(BO[i]); return c; }));
let vong1 = 0, x = 0, v = 0, truoc = 0, khung = 0, thayBo = false, re = false, tay = null, nghi = 0, tatTay = false, daKeo = 0;
const troi = () => !it.matches, dat = () => hang.style.transform = `translate3d(${-x}px,0,0)`, quanh = n => vong1 ? ((n % vong1) + vong1) % vong1 : 0;
function buocTroi(luc) {
  const dt = Math.min(.05, (luc - truoc) / 1000 || 0); truoc = luc;
  if (!tay) { const dich = re || tatTay || luc < nghi || khungBo.contains(document.activeElement) ? 0 : TOC_DO; v += (dich - v) * Math.min(1, dt * 4); if (Math.abs(v - dich) < .05) v = dich; x = quanh(x + v * dt); dat(); }
  khung = thayBo && troi() ? requestAnimationFrame(buocTroi) : 0;
}
const chayTroi = () => { if (!khung && thayBo && troi()) { truoc = performance.now(); khung = requestAnimationFrame(buocTroi); } };
function do_() {
  khungBo.classList.toggle('troi', troi()); nutTroi.hidden = !troi();
  if (troi()) { if (!ban[0].isConnected) hang.append(...ban); vong1 = ban[0].offsetLeft - the5[0].offsetLeft; x = quanh(x); dat(); chayTroi(); }
  else { ban.forEach(c => c.remove()); hang.style.transform = ''; }
}
new IntersectionObserver(([e]) => { thayBo = e.isIntersecting; chayTroi(); }).observe(khungBo);
khungBo.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') re = true; }); khungBo.addEventListener('pointerleave', () => re = false);
khungBo.addEventListener('pointerdown', e => { if (!troi() || e.button) return; tay = { x: e.clientX, goc: x, cu: e.clientX, luc: e.timeStamp }; v = 0; daKeo = 0; });
addEventListener('pointermove', e => {
  if (!tay) return; const d = e.clientX - tay.x; if (!daKeo && Math.abs(d) < 6) return; daKeo = 1; khungBo.classList.add('keo');
  const dt = (e.timeStamp - tay.luc) / 1000; if (dt > 0) v = v * .6 - (e.clientX - tay.cu) / dt * .4; tay.cu = e.clientX; tay.luc = e.timeStamp; x = quanh(tay.goc - d); dat();
});
for (const s of ['pointerup', 'pointercancel']) addEventListener(s, e => { if (!tay) return; if (e.timeStamp - tay.luc > 90) v = 0; v = Math.max(-1600, Math.min(1600, v)); tay = null; khungBo.classList.remove('keo'); setTimeout(() => daKeo = 0); if (e.pointerType !== 'mouse') nghi = performance.now() + 3500; });
khungBo.addEventListener('click', e => { if (daKeo) { e.preventDefault(); e.stopPropagation(); daKeo = 0; } }, true);
khungBo.addEventListener('wheel', e => { if (troi() && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); x = quanh(x + e.deltaX); v = 0; nghi = performance.now() + 1500; dat(); } }, { passive: false });
khungBo.addEventListener('dragstart', e => e.preventDefault());
nutTroi.onclick = () => { tatTay = !tatTay; nutTroi.textContent = tatTay ? 'Cho chạy tiếp' : 'Dừng hàng mẫu'; };
/* Tab tới bộ nào thì hàng đứng lại và đưa bộ đó vào giữa màn. */
the5.forEach(a => a.addEventListener('focusin', () => { if (!troi() || !a.lastChild.matches(':focus-visible')) return; khungBo.scrollLeft = 0; v = 0; x = quanh(a.offsetLeft - (innerWidth - a.offsetWidth) / 2); if (x > a.offsetLeft) x = 0; dat(); }));
addEventListener('resize', do_); it.addEventListener('change', do_); document.fonts.ready.then(do_);
chon(dang, true); tinh(); do_();
/* Mở trang: mười móng tự sơn lần lượt từ trái sang, một lần. */
if (!it.matches) { mong.forEach((m, i) => { m.t = 0; m.tre = 350 + i * 90; ve(m); }); if (!chay) chay = requestAnimationFrame(vong); }
