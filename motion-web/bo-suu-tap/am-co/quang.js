/* Quàng mấy vòng: cầm đầu khăn quay quanh cổ con cừu. Khăn dài bao nhiêu thì quấn được bấy nhiêu, hết khăn là đứng tay. */
import { SOI, VONG, so, soVong, theoDoi, doiSo } from './tiem.js';
import { kep, em, PI, duong } from './len.js';
import { Canh, $, tinh, keo, dan } from './canh.js';
import { Cuu } from './cuu.js';
import { ConCuu, KhoiTho, coKhoi, phong } from './dan-cuu.js';
import { DANG } from './dang-cuu.js';
const TAU = PI * 2, cuu = new Cuu(), LOI = ['Vắt vậy gió lùa vô hết.', 'Đỡ đỡ rồi đó.', 'Ấm à. Đừng gỡ nghen.', 'Ưm ưm ưm.'], CHU = ['Quàng một vòng đi, vắt hờ vậy đi xe là bay.', 'Một vòng là kiểu đi làm, đi chợ.', 'Hai vòng thì đi xe máy sáng sớm được.', 'Nó nói ấm. Thử xong trả chị nghen.'];
const con = new ConCuu({ vt: .82, hay: ['khach', 'tro', 'len', 'xa', 'khach', 'nhai'], khung: [4.4, 4.9, -.1, .2] }), hoi = new KhoiTho();
let cx, cy, v, san = 0, ng = 0, th = 0, dich = 0, giu = null, pg = 0;
const toiDa = () => Math.min(3, soVong(so.cm));
/* a = 0 là sau gáy. Mỗi vòng nằm ngang bằng, chỗ nhích lên vòng kế giấu sau gáy. */
const diem = a => { const n = Math.floor(a / TAU + 1e-6), r = (47 + 2 * n) * v; const x = r * Math.sin(a), y = (-12 * Math.cos(a) - (coKhoi() ? 17 * n + (n > 1 ? 13 : 0) : 15 * n) + 14) * v, c = Math.cos(ng), q = Math.sin(ng); return [cx + x * c - y * q, cy + x * q + y * c, -Math.cos(a)]; };
function ghi() {
  const n = Math.round(dich / TAU), m = toiDa(), con = Math.round((so.cm - n * VONG) / 2); $('#soQuang').textContent = `Khăn ${so.cm} phân quàng được ${m ? `${m} vòng` : 'chưa đủ một vòng'}`; $('#soTha').textContent = n ? `Quấn ${n} vòng, mỗi bên còn ${con} phân` : `Vắt hờ, mỗi bên thả ${con} phân`; $('#chuQuang').textContent = CHU[n];
  $('#themVong').disabled = n >= m; $('#boVong').disabled = !n; canh?.noi(LOI[n]); if (tinh) canh?.veLai();
}
const quan = n => { dich = kep(n, 0, toiDa()) * TAU; ghi(); };
const canh = new Canh('#quang', {
  dat(s) { const { W, H, nho } = s; if (coKhoi()) { const u = nho ? Math.min(W / 300, (s.duoi - s.tren - 74) / 356) : Math.min(W / 1440, H / 860) * 1.84; v = u * .86; san = nho ? s.duoi - 38 * u : H * .90; con.dat(nho ? W * .5 : W * .62, san - 150 * u, u); con.san(tinh); con.buoc(s, .001, { dang: DANG.ngoi, tinh: true }); ng = 0; [cx, cy] = coGiua(); } else if (nho) { v = Math.min(W / 290, (s.duoi - s.tren - 14) / 250); cx = W * .47; cy = s.duoi - 88 * v; } else { v = Math.min(W / 1440, H / 860) * 2.15; cx = W * .6; cy = H * .59; } const k = $('#cam'); k.style.width = k.style.height = 190 * v + 'px'; k.style.left = cx - 95 * v + 'px'; k.style.top = cy - 90 * v + 'px'; },
  vao() { if (!dich) quan(1); },
  buoc(s, dt) {
    if (!giu) th = tinh ? dich : dan(th, dich, 4.5, dt); if (!coKhoi()) return; const n = th / TAU, am = kep(n / 2), T = con.vao(giu || s.mo);
    con.buoc(s, dt, { dang: DANG.ngoi, trui: 1, lanh: 1 - am, tinh, rieng: giu ? { huong: [.76 + (T[0] + .6) * .22, kep((T[1] + 1.1) * .16, -.25, .4), 0], ngo: [T[0] + .4, -T[1] - 1.2, 3], mi: .7 } : n > 2.4 ? { huong: [.72 + Math.sin(s.t * .5) * .10, .04 + Math.sin(s.t * .8) * .04, .10], ngo: [.1, .3, 9], mi: .26, hip: 1, tai: .75, mieng: [.2, 0] } : n > 1.6 && s.t % 9 > 5 ? { huong: [.72, .10, .16], mi: -.12, hip: 1.1, tai: .5, mieng: [.24, 0] } : null });
    if (!tinh) hoi.buoc(dt, con, 1 - am * 1.6);
  },
  ve(s) { if (coKhoi()) this.veKhoi(s); else this.vePhang(s); },
  veKhoi(s) {
    const { c, but, t, nho } = s, n = th / TAU, mau = so.mau, soi = so.soi, u2 = v * .62, R = Math.round(17 * v), px = 3.5 * v, song = tinh ? 0 : 1; phong(s, '126,62,10', san - 40 * v, { sang: .34, toi: .26, x: .62 }); con.bong(c, { mau: '92,38,20', a: .62, rx: 170, ry: 30, x: 34, chan: false });
    [cx, cy] = coGiua(); const D = con.dinhDau(), M = con.xuong('co1', [-.92, .24, 0]); ng = kep(Math.atan2(D[0] - M[0], M[1] - D[1]) * .5, -.22, .22);
    /* mỗi hàng mũi xoay theo tiếp tuyến của vòng, chỗ quay đi thì hẹp và tối lại */
    const cot = (truoc, tu = 0, den = th) => { const w = 9.2 * SOI[soi][2] * u2, da = w / (49 * v), m = Math.ceil(den / da); for (let i = m - 1; i >= 0; i--) { const a = Math.min(den, (i + .5) * da), p = diem(a); if (a < tu || p[2] > 0 != truoc || Math.abs(p[2]) < .09) continue; const x = Math.abs(p[2]), h = but.hang(mau, i % 2, soi, R, u2, Math.min(4, Math.round((1 - x) * 4.4) + (truoc ? 0 : 2))), bw = h.width / but.D * Math.max(.24, x), bh = h.height / but.D; c.save(); c.translate(p[0], p[1]); c.rotate(ng - Math.sin(a) * .06); const co = .84 + .16 * x; c.drawImage(h, -bw / 2, -bh * co / 2, bw, bh * co); c.restore(); } };
    cot(false); const kieu = { mau, mauCu: mau, tru: 1.03 }; con.ve(s, kieu);
    /* hai đầu khăn thả trước ngực, dài quá thì chạm sàn rồi nằm ra hai bên */
    const con_ = (so.cm - n * VONG) / 2 * px, lay = Math.sin(t * 1.4) * 3 * v * song, bang = { R, mau, soi, u: u2, t, bong: [5, 7] }, day = san + 10 * v, vai = 36 - 6 * kep(n);
    const tha = b => { const L = con_, x = cx + b * vai * v, xa = cx + b * 46 * v - b * lay; return duong([[x, cy + 2 * v], [cx + b * (vai + 7) * v, cy + 50 * v], [xa, cy + 120 * v], [xa + b * 6 * v, day - 20 * v], [xa + b * 26 * v, day + (b > 0 ? 6 : 16) * v], [xa + b * 900 * v, day + (b > 0 ? 10 : 24) * v]], L); };
    but.khan({ ...bang, P: tha(-1), L: con_ }); if (!giu) but.khan({ ...bang, P: tha(1), L: con_ });
    const cam = truoc => { if (!giu) return; const a = diem(th); if (a[2] > 0 != truoc) return; const xa = Math.hypot(giu[0] - a[0], giu[1] - a[1]), L = Math.max(con_, xa + 24 * v); but.khan({ ...bang, P: duong([a, [(a[0] + giu[0]) / 2, Math.max(a[1], giu[1]) + 6 * v], [giu[0], giu[1]], [giu[0] + 5 * v, giu[1] + 60 * v], [giu[0] + 6 * v, giu[1] + 900 * v]], L), L }); };
    con.ve(s, { ...kieu, phan: 2 }); cam(false);
    /* bóng của vòng khăn đổ xuống ngực */
    if (n > .1) { const y = cy + 30 * v, g = c.createRadialGradient(cx, y, 4, cx, y, 58 * v); g.addColorStop(0, `rgba(80,20,50,${.5 * kep(n)})`); g.addColorStop(1, 'rgba(80,20,50,0)'); c.save(); c.translate(0, y * .62); c.scale(1, .38); c.fillStyle = g; c.fillRect(cx - 60 * v, y - 60 * v, 120 * v, 120 * v); c.restore(); }
    cot(true); con.ve(s, { ...kieu, phan: 1 }); if (th > TAU * 2) cot(true, TAU * 2); cam(true); hoi.ve(c, con, .3);
    const p = con.dinhDau(); s.datNoi(p[0] + (nho ? 20 : 74) * v, p[1] - (nho ? 14 : 10) * v);
  },
  vePhang(s) {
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
function coGiua() { const p = con.xuong('co1', [-1.08, .44, 0]); return [p[0], p[1]]; }
const goc = (x, y) => Math.atan2(-(x - cx), y - cy);
keo($('#cam'), canh, {
  nhan(x, y) { giu = [x, y]; pg = goc(x, y); }, di(x, y) { giu = [x, y]; const g = goc(x, y); let d = g - pg; if (d > PI) d -= TAU; if (d < -PI) d += TAU; pg = g; const m = toiDa() * TAU + .5; if (th + d > m && d > 0) canh.noi('Hết khăn rồi, kéo nữa nghẹt thở.'); th = kep(th + d, 0, m); dich = th; }, tha() { giu = null; quan(Math.round(th / TAU)); },
});
$('#themVong').onclick = () => quan(Math.round(dich / TAU) + 1); $('#boVong').onclick = () => quan(Math.round(dich / TAU) - 1); $('#daiQuang').addEventListener('input', e => doiSo({ cm: +e.target.value }));
theoDoi(s => { $('#daiQuang').value = s.cm; $('#daiQuang').setAttribute('aria-valuetext', `${s.cm} phân`); if (dich > toiDa() * TAU) dich = toiDa() * TAU; ghi(); });
