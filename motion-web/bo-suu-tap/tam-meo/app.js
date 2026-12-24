import { ManhVe, giaiMa } from './phim.js';
const $ = s => document.querySelector(s), tinh = matchMedia('(prefers-reduced-motion:reduce)');
const kep = (x, a, b) => Math.min(b, Math.max(a, x)), dong = n => (n * 1000).toLocaleString('vi-VN') + ' đ';

/* Giá mẫu, tính bằng nghìn đồng. Tắm và cạo theo cân nặng, hai món còn lại một giá. */
export const NAC = [3, 5, 8, 10];
export const MON = {
  tam: { ten: 'Tắm sấy', gia: [220, 280, 360, 450], noi: 'Nước lạnh là tôi nghỉ chơi.', dien: 'nuoc' },
  roi: { ten: 'Gỡ lông rối', gia: [80, 80, 80, 80], noi: 'Kéo nữa là cắn đó.', dien: 'ne' },
  mat: { ten: 'Tỉa mặt', gia: [50, 50, 50, 50], noi: 'Mặt này mà còn phải tỉa?', dien: 'doi' },
  cao: { ten: 'Cạo lông', gia: [120, 150, 190, 240], noi: 'Cạo xong tôi mặc gì?', dien: 'keu' },
};
const kg = $('#kg'), o = [...document.querySelectorAll('#mon input')], noi = $('#noi'), chuKg = () => (+kg.value).toFixed(1).replace('.', ',') + ' kg';
/* nen.js và duoi.js đọc trạng thái ở đây, nghe các sự kiện 'co', 'mon', 'can', 'dien', 'cat'. */
export const MEO = { mon: new Set(), kg: 4.2, tinh: tinh.matches, tran: [.76, .1], mui: [.77, .27], w: 0, h: 0, x: 0, y: 0, to: 1,
  diem(p) { return [this.x + this.w * (.62 + (p[0] - .62) * this.to), this.y + this.h * (.97 + (p[1] - .97) * this.to)]; } };
const bao = (ten, detail) => document.dispatchEvent(new CustomEvent(ten, { detail }));
function tinhTien() {
  const n = NAC.findIndex(x => +kg.value <= x), chon = o.filter(i => i.checked), tong = chon.reduce((t, i) => t + MON[i.value].gia[n], 0);
  for (const i of o) i.parentElement.querySelector('small').textContent = dong(MON[i.value].gia[n]);
  $('#so').value = chuKg(); kg.setAttribute('aria-valuetext', chuKg());
  $('#chon').textContent = chon.length ? chon.length + ' món, giá mẫu' : 'Chưa chọn món nào';
  $('#tong').textContent = $('#tong2').textContent = dong(tong);
  $('#ds').replaceChildren(...(chon.length ? chon : [null]).map(i => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = i ? MON[i.value].ten : 'Chưa chọn món nào'; b.textContent = i ? dong(MON[i.value].gia[n]) : ''; li.append(a, b); return li; }));
  MEO.mon = new Set(chon.map(i => i.value)); MEO.kg = +kg.value; MEO.to = .93 + (MEO.kg - 1) / 9 * .12;
  $('#meo').style.setProperty('--to', MEO.to.toFixed(3)); $('#xong').textContent = '';
}
kg.addEventListener('input', () => { tinhTien(); if (+kg.value > 8) noi.textContent = 'Lông không đó. Lông thôi.'; else if (+kg.value < 2.5) noi.textContent = 'Cân hư rồi.'; bao('can'); });
$('#buoi').addEventListener('change', () => { $('#xong').textContent = ''; });
$('#chep').addEventListener('click', async () => {
  if (!MEO.mon.size) { $('#xong').textContent = 'Chưa có món nào trên phiếu. Bạn chọn món trước rồi chép nhé.'; return; }
  const t = 'Chịu Tắm, phiếu của mèo ' + chuKg() + '\n' + [...document.querySelectorAll('#ds li')].map(l => l.firstChild.textContent + ': ' + l.lastChild.textContent).join('\n') + '\nTạm tính: ' + $('#tong').textContent + '\nBuổi: ' + $('#buoi').value;
  try { await navigator.clipboard.writeText(t); noi.textContent = 'Tôi có đồng ý đâu.'; $('#xong').textContent = 'Đã chép phiếu. Đây là trang mẫu nên chưa gửi đi đâu cả.'; } catch { $('#xong').textContent = 'Máy không cho chép. Bạn bôi đen phiếu rồi chép tay giúp nhé.'; }
});

/* Con mèo: mọi đoạn phim đều bắt đầu từ cùng một dáng nhìn thẳng. 'trai', 'phai', 'len', 'xuong' là bốn nhánh quay đầu,
   'yen' là lúc ngồi chơi (chớp mắt, ve vẩy đuôi), 'nuoc' là lúc bị xối nước. Đi từ nhánh này sang nhánh kia luôn qua dáng nhìn thẳng nên không bao giờ nhảy khung. */
const hop = $('#meo'), ve = $('#ve'), HAI = { x: ['trai', 'phai'], y: ['len', 'xuong'] }, muc = new Float32Array(128);
let tin, may, P = {}, truc = 'x', goc = 0, toc = 0, dich = { truc: 'x', goc: 0 }, loc = 0, nguoi = -1e9, dung = 0, tuNhin = 0, cuoi = 0, dien = null, cho = null, xTro = null, yTro = 0, giuaTu = 0;
const nhanh = (t, g) => P[HAI[t][g < 0 ? 0 : 1]], bien = (t, d) => { const p = P[HAI[t][d]]; return p ? p.goc[p.goc.length - 1] : 0; };
/* Góc ra số khung có phần lẻ: bảng góc đo từ chính phim, nên quay đều dù phim gốc lúc nhanh lúc chậm. */
function khungTheoGoc(b, g) { let l = 0, r = b.length - 1; if (g >= b[r]) return r; while (r - l > 1) { const m = l + r >> 1; b[m] <= g ? l = m : r = m; } return l + (g - b[l]) / Math.max(1e-4, b[r] - b[l]); }
function nhin(x, y, gio = performance.now()) {
  const m = MEO.diem(tin.mat), dx = x - m[0], dy = y - m[1], nua = dx < 0 ? Math.max(160, m[0]) : Math.max(160, innerWidth - m[0]), u = kep(dx / nua, -1, 1);
  const giua = Math.abs(dx) < MEO.w * .1 && Math.abs(dy) > MEO.h * .2; if (!giua) giuaTu = gio;   // con trỏ nằm hẳn trên hay dưới mặt mèo một lúc thì mới ngước, cúi
  const d = dy < 0 ? 0 : 1; if (giua && gio - giuaTu > 160 && bien('y', d)) { dich = { truc: 'y', goc: (d ? 1 : -1) * bien('y', d) * kep((Math.abs(dy) - MEO.h * .12) / (MEO.h * .4), 0, 1) }; return; }
  dich = { truc: 'x', goc: Math.sign(u) * bien('x', u < 0 ? 0 : 1) * Math.sin(Math.min(1, Math.abs(u) * 1.08) * Math.PI / 2) };
}
function co() {
  MEO.x = hop.offsetLeft; MEO.y = hop.offsetTop; MEO.w = hop.offsetWidth; MEO.h = hop.offsetHeight;
  const q = Math.min(devicePixelRatio, 2) * MEO.to, w = Math.round(Math.min(MEO.w * q, tin ? tin.w / (tin.hop[2] - tin.hop[0]) * 1.25 : 1e4)), h = Math.round(w * MEO.h / MEO.w); if (ve.width != w || ve.height != h) { ve.width = w; ve.height = h; }
}
const pha = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
function hien(p, i, gio, tho, ve0) {   // ve0: 0..1, hòa dần về dáng nhìn thẳng
  if (p.vid) { if (p.moi || !p.o) { p.o = may.nap(p.vid, tin.w, tin.h, p.o); p.moi = false; } p.anh = { [kep(Math.floor(i), 0, p.tran.length - 1)]: p.o, length: p.tran.length }; }
  const thu = !tho && p.thu, n = (thu || p.anh).length - 1, k = kep(i - Math.floor(i), 0, 1); let a = kep(Math.floor(i), 0, n), b = Math.min(n, a + 1); if (thu) { a = thu[a]; b = thu[b]; } if (!p.anh[a]) return;
  MEO.tran = pha(p.tran[a], p.tran[b], k); MEO.mui = pha(p.mui[a], p.mui[b], k); MEO.khung = p.ten + i.toFixed(2);
  let m = null; if (MEO.matNuoc) { const [l, t] = MEO.diem([tin.hop[0], tin.hop[1]]), [r, d] = MEO.diem([tin.hop[2], tin.hop[3]]); for (let j = 0; j < 128; j++) muc[j] = (MEO.matNuoc(l + (r - l) * j / 127) - t) / (d - t); m = muc; }
  const [x0, y0, x1, y1] = tin.hop, o = [x0, y0, x1 - x0, y1 - y0]; if (ve0) { MEO.tran = pha(MEO.tran, tin.tran, ve0); MEO.mui = pha(MEO.mui, tin.mui, ve0); return may.ve(p.anh[a], P.trai.anh[0], ve0, gio, m, o); }
  may.ve(p.anh[a], p.anh[b] || p.anh[a], k, gio, m, o);
}
/* Mỗi món một phản ứng. 'nuoc' là đoạn phim riêng, ba món kia là chuỗi hướng nhìn [trục, phần của góc tối đa, đứng lại bao lâu]. */
const DIEN = { nuoc: 'nuoc', ne: [['x', -.9, 620], ['x', .25, 260]], doi: [['x', .5, 620], ['x', -.2, 260]], keu: [['y', -.95, 700]] };
MEO.dien = (ten, tuMo) => { if (!tin || tinh.matches) return; const d = DIEN[ten]; if (typeof d == 'string') { if (P[d] && !(tuMo && nguoi > 0)) { cho = d; giu = tuMo ? 0 : 44; } return; } dien = { d, i: 0, tu: 0 }; };
let giu = 0, chay = null;   // đoạn phim đang phát từ dáng nhìn thẳng tới dáng nhìn thẳng: { p, i, ve }
function buoc(gio) {
  requestAnimationFrame(buoc);
  const dt = Math.min(.05, (gio - cuoi) / 1000); cuoi = gio; if (document.hidden || scrollY > innerHeight || !P.trai || dt <= 0) return;
  if (dien) { const [t, g, lau] = dien.d[dien.i], d = g < 0 ? 0 : 1; dich = { truc: t, goc: g * bien(t, d) }; if (truc == t && Math.abs(goc - dich.goc) < 4) { dien.tu ||= gio; if (gio - dien.tu > lau) { dien.tu = 0; if (++dien.i >= dien.d.length) { dien = null; dung = gio; dich = { truc: 'x', goc: 0 }; } } } }
  else if (cho && !giu && gio - nguoi < 150) cho = null;
  else if (cho) dich = { truc: 'x', goc: 0 };
  else if (gio - nguoi > 3200) { if (gio > tuNhin) { const m = Math.random(); dich = !MEO.cham && nguoi > 0 || m < .45 ? { truc: 'x', goc: 0 } : m < .85 ? { truc: 'x', goc: (Math.random() < .5 ? -1 : 1) * bien('x', 0) * (.35 + Math.random() * .5) } : { truc: 'y', goc: -bien('y', 0) * .7 }; tuNhin = gio + 2600 + Math.random() * 2400; } }
  else if (xTro != null) nhin(xTro, yTro, gio);
  // đang phát đoạn ngồi chơi hay đoạn xối nước
  if (chay) {
    const n = (chay.p.thu || chay.p.anh).length - 1, gap = chay.p == P.yen && (cho || dien || Math.abs(dich.goc) > 5);
    if (chay.p.vid) { const v = chay.p.vid; chay.i = v.ended ? n : Math.max(.01, Math.min(n - .01, v.currentTime * chay.p.nhip));
      // con trỏ động đậy thì thôi diễn, hòa êm về dáng nhìn thẳng rồi nhìn theo; người vừa bấm chọn món thì cho liếm xong một cái đã
      if (chay.tha == null && chay.i >= giu && gio - nguoi < 150 && Math.abs(dich.goc) > 6) chay.tha = gio;
      if (chay.tha != null) { const q = (gio - chay.tha) / 220; if (q < 1) return hien(chay.p, chay.i, gio, 0, q * q * (3 - 2 * q) || .001); v.pause(); chay.i = n; } }
    else if (gap || chay.ve != null) { if (chay.ve == null) { const j = Math.min(n, Math.round(chay.i)); chay.ve = chay.p.lui[j]; chay.day = chay.p.day?.[j] || 0; } chay.toc += (5 - chay.toc) * (1 - Math.exp(-dt * 14)); chay.ve -= chay.toc * chay.p.nhip * dt; if (chay.ve > chay.day) return hien(chay.p, chay.ve, gio, 1); chay.i = 0; }   // có chuyện để nhìn: đuôi rút thẳng về rồi quay đầu
    else { chay.toc += (1 - chay.toc) * (1 - Math.exp(-dt * 6)); chay.i += chay.toc * chay.p.nhip * dt; }
    if (chay.i > 0 && chay.i < n) return hien(chay.p, chay.i, gio);
    dung = gio; if (chay.p == P.nuoc) nguoi = Math.max(nguoi, gio - 2000); chay = null; goc = loc = toc = 0; truc = 'x';
  }
  // lò xo giảm chấn đủ: con trỏ vọt đi thì đích được làm mềm trước, tốc độ có trần, nên đầu quay êm và có đà
  const dg = dich.truc == truc ? dich.goc : 0, W = 11, TRAN = 230; let d1 = dt / 4;
  for (let i = 0; i < 4; i++) { loc += (dg - loc) * (1 - Math.exp(-d1 * 13)); toc += ((loc - goc) * W * W - toc * 2 * W) * d1; toc = kep(toc, -TRAN, TRAN); goc += toc * d1; }
  goc = kep(goc, -bien(truc, 0), bien(truc, 1)); if (dich.truc != truc && Math.abs(goc) < .6) { truc = dich.truc; toc *= .5; loc = goc; }
  const lang = Math.abs(goc - dg) < .5 && Math.abs(toc) < 3; if (!lang) dung = gio;
  if (Math.abs(goc) < .5 && lang && dich.truc == truc) {
    if (cho) { const v = P[cho].vid; v.currentTime = 0; v.play().catch(() => {}); chay = { p: P[cho], i: 0, toc: 1 }; cho = null; }
    else if (!dien && P.yen && Math.abs(dich.goc) < 5 && gio - dung > 90) chay = { p: P.yen, i: 0, toc: .4 };
    if (chay) return hien(chay.p, 0, gio);
  }
  // đứng yên một hướng thì vẫn nhúc nhích theo nhịp thở
  const nhe = kep((gio - dung) / 1200, 0, 1), g = goc + (Math.sin(gio * .0011) * 1.5 + Math.sin(gio * .00047 + 2) * 1.2) * nhe * kep(Math.abs(goc) / 12, 0, 1) * -Math.sign(goc || 1);
  MEO.goc = truc == 'x' ? goc : 0; const p = nhanh(truc, g) || P.trai; hien(p, khungTheoGoc(p.goc, Math.abs(g)), gio);
}
const nho = () => innerWidth <= 800 || devicePixelRatio * hop.offsetHeight < 520;
async function mo() {
  const bo = nho() ? 'nho' : 'lon'; tin = await (await fetch(`meo/${bo}.json`)).json(); co(); if (tinh.matches) { MEO.tran = tin.tran; MEO.mui = tin.mui; bao('co'); return; }
  may = new ManhVe(ve); MEO.may = may; const goi = [];
  for (const ten of ['trai', 'phai', 'yen', 'len', 'xuong', 'nuoc']) { const t = tin.doan[ten]; if (!t) continue; const p = { ...t, ten, anh: [] }; goi.push([ten, p]); }
  // có khung đầu là thay ảnh tĩnh ngay, khỏi chờ giải mã hết đoạn
  let da = 0; const lam = async ([ten, p]) => { await giaiMa(`meo/${bo}/${ten}.mp4`, { ...tin, ...p }, (f, i) => { p.anh[i] = may.nap(f, tin.w, tin.h, p.anh[i]); da++; if (!i && ten == 'trai') { hien(p, 0, performance.now(), 1); hop.classList.add('co'); } }); P[ten] = p; hop.dataset.xong = da; };
  await Promise.all(goi.slice(0, 2).map(lam)); nhin(MEO.diem(tin.mat)[0], MEO.diem(tin.mat)[1]);
  const cham = e => { const q = e.touches?.[0] || e; nguoi = performance.now(); MEO.cham = e.pointerType == 'touch' || !!e.touches; xTro = q.clientX; yTro = q.clientY + scrollY; };
  for (const k of ['pointermove', 'pointerdown', 'touchmove']) addEventListener(k, cham, { passive: true });
  hop.addEventListener('click', () => { noi.textContent = 'Đừng có sờ.'; MEO.dien('keu'); });
  requestAnimationFrame(t => { cuoi = t; buoc(t); }); hop.classList.add('co'); bao('co');
  /* Đoạn xối nước chỉ phát xuôi một mạch nên để trình duyệt tự giải mã, khỏi giữ sẵn khung. */
  const nuoc = goi.find(g => g[0] == 'nuoc'); if (nuoc) { const p = nuoc[1], v = p.vid = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: `meo/${bo}/nuoc.mp4` }), nhan = () => { p.moi = true; v.requestVideoFrameCallback(nhan); }; v.requestVideoFrameCallback ? v.requestVideoFrameCallback(nhan) : v.ontimeupdate = () => { p.moi = true; }; await new Promise(r => { v.oncanplaythrough = v.onerror = r; setTimeout(r, 6000); }); if (v.readyState > 1) P.nuoc = p; }
  for (const g of goi.slice(2)) if (g[0] != 'nuoc') await lam(g); hop.dataset.dien = 1; bao('dien');
}
for (const i of o) {
  const l = i.parentElement, nho = () => { if (i.checked) noi.textContent = MON[i.value].noi; };
  i.addEventListener('focus', () => { if (tin && !tinh.matches && i.matches(':focus-visible')) { const r = l.getBoundingClientRect(); nguoi = performance.now(); xTro = r.left + r.width / 2; yTro = r.top + r.height / 2; } });
  i.addEventListener('change', () => {
    tinhTien(); if (i.checked) { nho(); MEO.dien(MON[i.value].dien); if (MEO.mon.size == 4) noi.textContent = 'Hết người để hành rồi hả?'; } else noi.textContent = 'Khôn ra rồi đó.';
    bao('mon', { ma: i.value, bat: i.checked });
  });
}
addEventListener('resize', () => { co(); bao('co'); });
tinhTien(); co();
mo().catch(e => console.warn(e));   // không tải được khung thì vẫn còn ảnh tĩnh và phần tính giá
