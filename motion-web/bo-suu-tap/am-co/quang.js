/* Quàng mấy vòng: cầm đầu khăn quay quanh cổ con cừu. Khăn dài bao nhiêu thì quấn được bấy nhiêu, hết khăn là đứng tay. */
import { SOI, VONG, so, soVong, theoDoi, doiSo } from './tiem.js';
import { kep, em, PI, duong } from './len.js';
import { Canh, $, tinh, keo, dan } from './canh.js';
import { Cuu } from './cuu.js';
const TAU = PI * 2, cuu = new Cuu(), LOI = ['Vắt vậy gió lùa vô hết.', 'Đỡ đỡ rồi đó.', 'Ấm à. Đừng gỡ nghen.', 'Ưm ưm ưm.'], CHU = ['Quàng một vòng đi, vắt hờ vậy đi xe là bay.', 'Một vòng là kiểu đi làm, đi chợ.', 'Hai vòng thì đi xe máy sáng sớm được.', 'Nó nói ấm. Thử xong trả chị nghen.'];
let cx, cy, v, th = 0, dich = 0, giu = null, pg = 0;
const toiDa = () => Math.min(3, soVong(so.cm));
/* a = 0 là sau gáy. Mỗi vòng nằm ngang bằng, chỗ nhích lên vòng kế giấu sau gáy. */
const diem = a => { const n = Math.floor(a / TAU + 1e-6), r = (47 + 2 * n) * v; return [cx + r * Math.sin(a), cy + (-12 * Math.cos(a) - 15 * n + 14) * v, -Math.cos(a)]; };
function ghi() {
  const n = Math.round(dich / TAU), m = toiDa(), con = Math.round((so.cm - n * VONG) / 2); $('#soQuang').textContent = `Khăn ${so.cm} phân quàng được ${m ? `${m} vòng` : 'chưa đủ một vòng'}`; $('#soTha').textContent = n ? `Quấn ${n} vòng, mỗi bên còn ${con} phân` : `Vắt hờ, mỗi bên thả ${con} phân`; $('#chuQuang').textContent = CHU[n];
  $('#themVong').disabled = n >= m; $('#boVong').disabled = !n; canh?.noi(LOI[n]); if (tinh) canh?.veLai();
}
const quan = n => { dich = kep(n, 0, toiDa()) * TAU; ghi(); };
const canh = new Canh('#quang', {
  dat(s) { const { W, H, nho } = s; if (nho) { v = Math.min(W / 290, (s.duoi - s.tren - 14) / 250); cx = W * .47; cy = s.duoi - 88 * v; } else { v = Math.min(W / 1440, H / 860) * 2.15; cx = W * .6; cy = H * .59; } const k = $('#cam'); k.style.width = k.style.height = 190 * v + 'px'; k.style.left = cx - 95 * v + 'px'; k.style.top = cy - 90 * v + 'px'; },
  vao() { if (!dich) quan(1); },
  buoc(s, dt) { if (!giu) th = tinh ? dich : dan(th, dich, 4.5, dt); },
  ve(s) {
    const { c, but, t } = s, n = th / TAU, am = kep(n / 2), mau = so.mau, soi = so.soi, u2 = v * .6, R = Math.round(17 * v), px = 3.6 * v, song = tinh ? 0 : 1;
    /* mình nó nhìn thẳng: hai vai trụi, còn sót mấy lọn */
    for (let i = 0; i < 18; i++) { const b = i % 2 ? 1 : -1, f = (.34 + (i >> 1) * .115), z = (34 + i * 7 % 12) * v; c.drawImage(but.lon(mau, 1 + i % 4, i % 5, v), cx + b * Math.cos(f) * 132 * v - z / 2, cy + (172 - Math.sin(f) * 132) * v - z / 2, z, z); }
    let g = c.createRadialGradient(cx - 40 * v, cy + 70 * v, 10, cx, cy + 165 * v, 175 * v); g.addColorStop(0, '#ffe3d2'); g.addColorStop(.5, '#f3b39f'); g.addColorStop(1, '#a35a66'); c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy + 172 * v, 132 * v, 134 * v, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(170,84,90,.3)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(cx + (-92 + i * 37 % 184) * v, cy + (88 + i * 59 % 110) * v, 1.3 * v, 0, 7); c.fill(); }
    const cot = (truoc, het = th) => { const w = 9.2 * SOI[soi][2] * u2, da = w / (48 * v), m = Math.ceil(het / da); for (let i = m - 1; i >= 0; i--) { const a = Math.min(het, (i + .5) * da), p = diem(a); if (p[2] > 0 != truoc) continue; const x = Math.abs(p[2]), h = but.hang(mau, i % 2, soi, R, u2, Math.min(4, Math.round((1 - x) * 3) + (truoc ? 0 : 1))), bw = h.width / but.D * Math.max(.24, x), bh = h.height / but.D; c.drawImage(h, p[0] - bw / 2, p[1] - bh / 2, bw, bh); } };
    c.save(); c.translate(0, -2 * v); cot(false, TAU * 1.0); c.restore(); cot(false); c.fillStyle = g; c.beginPath(); c.moveTo(cx - 27 * v, cy - 30 * v); c.quadraticCurveTo(cx - 28 * v, cy + 34 * v, cx - 70 * v, cy + 60 * v); c.quadraticCurveTo(cx, cy + 90 * v, cx + 70 * v, cy + 60 * v); c.quadraticCurveTo(cx + 28 * v, cy + 34 * v, cx + 27 * v, cy - 30 * v); c.fill(); g = c.createLinearGradient(0, cy, 0, cy + 62 * v); g.addColorStop(0, 'rgba(110,40,70,.55)'); g.addColorStop(1, 'rgba(110,40,70,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(cx - 27 * v, cy - 30 * v); c.quadraticCurveTo(cx - 28 * v, cy + 34 * v, cx - 58 * v, cy + 60 * v); c.lineTo(cx + 58 * v, cy + 60 * v); c.quadraticCurveTo(cx + 28 * v, cy + 34 * v, cx + 27 * v, cy - 30 * v); c.fill();
    const con = (so.cm - n * VONG) / 2 * px, lay = Math.sin(t * 1.4) * 3 * v * song, bang = { R, mau, soi, u: u2, t, tua: [0, 1], bong: [4, 8] }, tuot = kep(1 - n), vai = 31 + 13 * tuot;
    const thaA = duong([[cx - vai * v, cy - 4 * v], [cx - (vai + 3) * v, cy + 42 * v], [cx - 33 * v + lay, cy + 40 * v + con]], con), thaB = duong([[cx + vai * v, cy - 4 * v], [cx + (vai + 3) * v, cy + 42 * v], [cx + 33 * v - lay, cy + 40 * v + con]], con);
    but.khan({ ...bang, P: thaA, L: con }); if (!giu) but.khan({ ...bang, P: thaB, L: con });
    const cam = truoc => { if (!giu) return; const a = diem(th); if (a[2] > 0 != truoc) return; const P = duong([a, [giu[0], giu[1]], [giu[0] + 4, giu[1] + con]], con); but.khan({ ...bang, P, L: con }); };
    cam(false); c.save(); c.translate(cx, cy - 68 * v); c.scale(v, v); cuu.dau(but, { t, dt: s.dt || 0, tinh, lon: (f, q, k) => but.lon(mau, q, k, v), lanh: 1 - am, run: Math.sin(t * 47) * 2.2 * (1 - am) * song, tam: [(s.mo[0] - cx) / v, (s.mo[1] - cy) / v + 64], mieng: n > .8 ? (n > 1.5 ? 'cuoi' : '') : null, mi: n > 1.6 ? .5 : .12, khongKhoi: n > .6 }); c.restore();
    /* vòng trước nằm đè lên cằm */
    cot(true); cam(true); s.datNoi(cx + (s.nho ? 46 : 74) * v, cy - (s.nho ? 145 : 104) * v);
  },
});
const goc = (x, y) => Math.atan2(-(x - cx), y - cy);
keo($('#cam'), canh, {
  nhan(x, y) { giu = [x, y]; pg = goc(x, y); }, di(x, y) { giu = [x, y]; const g = goc(x, y); let d = g - pg; if (d > PI) d -= TAU; if (d < -PI) d += TAU; pg = g; const m = toiDa() * TAU + .5; if (th + d > m && d > 0) canh.noi('Hết khăn rồi, kéo nữa nghẹt thở.'); th = kep(th + d, 0, m); dich = th; }, tha() { giu = null; quan(Math.round(th / TAU)); },
});
$('#themVong').onclick = () => quan(Math.round(dich / TAU) + 1); $('#boVong').onclick = () => quan(Math.round(dich / TAU) - 1); $('#daiQuang').addEventListener('input', e => doiSo({ cm: +e.target.value }));
theoDoi(s => { $('#daiQuang').value = s.cm; $('#daiQuang').setAttribute('aria-valuetext', `${s.cm} phân`); if (dich > toiDa() * TAU) dich = toiDa() * TAU; ghi(); });
