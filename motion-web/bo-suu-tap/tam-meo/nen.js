/* Phòng tắm ngập nước: mỗi món chọn thêm và mỗi ký mèo làm nước dâng lên; tắm thì vòi mở; vịt trôi, bọt nổi rồi vỡ. */
import { MEO } from './app.js?v=2';
const $ = s => document.querySelector(s), kep = (x, a, b) => Math.min(b, Math.max(a, x)), ngau = (a, b) => a + Math.random() * (b - a);
const dau = $('.dau'), tuong = $('#tuong'), sau = $('#sau'), truoc = $('#truoc');
const S = { w: 0, h: 0, q: 1, dt: true };   // khổ vùng vẽ, tính tới mép trên của mặt cân
function doKho() {
  const w = tuong.clientWidth, h = tuong.clientHeight, q = Math.min(devicePixelRatio, w > 800 ? 1.25 : 2);
  const doi = w != S.w || h != S.h || q != S.q; Object.assign(S, { w, h, q, dt: w <= 800 });
  if (doi) for (const c of [tuong, sau, truoc]) { c.width = Math.round(w * q); c.height = Math.round(h * q); c.getContext('2d').setTransform(q, 0, 0, q, 0, 0); }
  return doi;
}
/* Con trỏ tính theo vùng vẽ, kèm vận tốc. */
const tro = { x: -999, y: -999, vx: 0, vy: 0, co: false };
const theo = e => { const y = e.clientY + scrollY, x = e.clientX; if (tro.co) { tro.vx = x - tro.x; tro.vy = y - tro.y; } tro.x = x; tro.y = y; tro.co = true; tro.nghe?.(e); };
addEventListener('pointermove', theo, { passive: true });
addEventListener('pointerdown', e => { tro.co = false; theo(e); }, { passive: true });
function chay(ve) {
  let c = performance.now();
  const f = t => { requestAnimationFrame(f); const dt = Math.min(.034, (t - c) / 1000); c = t; if (document.hidden || scrollY > innerHeight || dt <= 0) return; ve(dt, t / 1000); };
  requestAnimationFrame(f);
}
const cs = sau.getContext('2d'), ct = truoc.getContext('2d'), TAU = Math.PI * 2;

function veTuong() {
  const c = tuong.getContext('2d'), o = S.dt ? 58 : Math.max(84, S.w / 17), hang = Math.ceil(S.h / o) + 1; c.fillStyle = '#163db8'; c.fillRect(0, 0, S.w, S.h);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, tong = ['#2458ee', '#1f4fe0', '#2a62f5', '#1c48d2'];
  for (let j = 0; j < hang; j++) for (let i = -1; i < S.w / o + 1; i++) {
    const x = i * o + (j % 2) * o / 2, y = j * o, g = c.createLinearGradient(x, y, x + o, y + o); g.addColorStop(0, '#ffffff40'); g.addColorStop(.22, '#ffffff0a'); g.addColorStop(1, '#00104026');
    c.beginPath(); c.roundRect(x + 2, y + 2, o - 4, o - 4, o * .1); c.fillStyle = r() < .035 ? '#ffd21f' : tong[r() * 4 | 0]; c.fill(); c.fillStyle = g; c.fill();
    c.strokeStyle = '#ffffff30'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + o * .16, y + o * .13); c.lineTo(x + o * .55, y + o * .13); c.stroke();
  }
}

/* Mặt nước: dãy cột lò xo, vật chạm vào thì gợn lan ra hai bên. */
let TR = 60, N = 0, cao, tocDo, muc = 0, mucDich = 0;
const buoc = 14, dich = () => S.h - MEO.h * (.13 + .075 * MEO.mon.size + .014 * (MEO.kg - 1));
const matNuoc = x => { const i = kep(x / buoc, 0, N - 2), k = i | 0; return muc + cao[k] + (cao[k + 1] - cao[k]) * (i - k); };
const day = (x, v, r = 3) => { const k = Math.round(x / buoc); for (let i = -r; i <= r; i++) if (k + i > 0 && k + i < N) tocDo[k + i] += v * (1 - Math.abs(i) / (r + 1)); };
function nuoc(dt, t) {
  const n = Math.max(1, Math.round(dt / .008)), h = dt / n;
  for (let b = 0; b < n; b++) {
    for (let i = 0; i < N; i++) { const tr = cao[Math.max(0, i - 1)], ph = cao[Math.min(N - 1, i + 1)]; tocDo[i] += ((tr + ph - 2 * cao[i]) * 900 - cao[i] * 14 - tocDo[i] * 1.5) * h; }
    for (let i = 0; i < N; i++) cao[i] = kep(cao[i] + tocDo[i] * h, -TR, TR);
  }
  mucDich = dich(); muc += (mucDich - muc) * (1 - Math.exp(-dt * 1.7));
}
const nen = x => Math.sin(x * .011 + T * 1.3) * 4 + Math.sin(x * .023 - T * 1.9) * 2.2;
let T = 0;
MEO.matNuoc = x => matNuoc(kep(x, 0, S.w)) + nen(x);   // con mèo gợn theo đúng đường nước này
function duongNuoc(c, lech, he) { c.beginPath(); c.moveTo(-20, S.h + 20); c.lineTo(-20, muc); for (let i = 0; i < N; i++) c.lineTo(i * buoc, muc + cao[i] * he + nen(i * buoc + lech) * he); c.lineTo(S.w + 40, S.h + 20); c.closePath(); }

/* Bong bóng: vẽ sẵn một quả, lúc chạy chỉ dán lại cho nhẹ. */
const qua = document.createElement('canvas'); qua.width = qua.height = 192;
{ const c = qua.getContext('2d'), v = c.createConicGradient(.6, 96, 96); ['#8ff6ff', '#ffffff', '#ffb3ec', '#fff2a6', '#a9ffd9', '#8ff6ff'].forEach((m, i) => v.addColorStop(i / 5, m));
  c.beginPath(); c.arc(96, 96, 90, 0, TAU); const g = c.createRadialGradient(96, 96, 40, 96, 96, 90); g.addColorStop(0, '#ffffff08'); g.addColorStop(.75, '#ffffff1f'); g.addColorStop(1, '#ffffff66'); c.fillStyle = g; c.fill();
  c.strokeStyle = v; c.lineWidth = 7; c.globalAlpha = .95; c.stroke(); c.globalAlpha = .35; c.lineWidth = 16; c.beginPath(); c.arc(96, 96, 79, 0, TAU); c.stroke(); c.globalAlpha = 1;
  c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.arc(96, 96, 64, 3.5, 4.3); c.stroke(); c.beginPath(); c.arc(96, 96, 64, 4.6, 4.68); c.stroke(); }
let bong = [], giot = [];
const themBong = (x, y, r) => bong.push({ x, y, r, vx: 0, vy: 0, p: ngau(0, 9), truoc: Math.random() < .45, tuoi: 0, tran: ngau(.03, .5) * S.h });
function vo(b) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + ngau(-.2, .2), v = ngau(60, 170) + b.r; giot.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: ngau(2, 4.5), s: ngau(.35, .6) }); } }
const danBong = (c, x, y, r, a = 1) => { c.globalAlpha = a; c.drawImage(qua, x - r * 1.067, y - r * 1.067, r * 2.133, r * 2.133); c.globalAlpha = 1; };

/* Vịt cao su: hình vẽ, trôi theo độ dốc của mặt nước. */
const vit = { x: 0, vx: 18, g: 0, quay: 1, huong: 1 };
/* Chỗ vịt hay đậu. Nước dâng tới ngang bóng lời của mèo thì vịt dạt hẳn sang phải bóng lời, khỏi trông như vịt đang nói. */
const loiMeo = document.querySelector('#noi'); let cho = .715, choLuc = -1;
function choDau(t) {
  if (S.dt) return .9; if (Math.abs(t - choLuc) < .3) return cho; choLuc = t;
  const y = loiMeo.offsetTop, vuong = muc + 40 > y && muc - 110 < y + loiMeo.offsetHeight; return cho = vuong ? Math.min(S.w - 84, loiMeo.offsetLeft + loiMeo.offsetWidth + 92) / S.w : .715;
}
function veVit(c, x, y, k, g, h) {
  c.save(); c.translate(x, y); c.rotate(g); c.scale(k * h, k); c.lineWidth = 3.5; c.strokeStyle = '#0b1f6b'; c.lineJoin = 'round';
  c.fillStyle = '#ffd21f'; c.beginPath(); c.moveTo(-56, -12); c.bezierCurveTo(-66, -34, -58, -44, -48, -40); c.bezierCurveTo(-36, -26, -18, -28, -4, -32); c.bezierCurveTo(-18, -62, 4, -88, 30, -84); c.bezierCurveTo(56, -80, 62, -50, 44, -34); c.bezierCurveTo(62, -20, 58, 22, 20, 26); c.lineTo(-22, 26); c.bezierCurveTo(-46, 24, -54, 6, -56, -12); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffb300'; c.beginPath(); c.moveTo(-30, -8); c.bezierCurveTo(-14, -22, 10, -18, 12, -4); c.bezierCurveTo(8, 12, -18, 14, -30, -8); c.fill(); c.stroke();
  c.fillStyle = '#ff5a2e'; c.beginPath(); c.moveTo(50, -66); c.bezierCurveTo(64, -70, 76, -62, 80, -56); c.bezierCurveTo(72, -46, 58, -46, 48, -50); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#0b1f6b'; c.beginPath(); c.arc(34, -66, 5.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(36, -68, 2, 0, TAU); c.fill();
  c.fillStyle = '#ffffff80'; c.beginPath(); c.ellipse(14, -72, 9, 5, -.7, 0, TAU); c.fill(); c.restore();
}

/* Vòi sen treo trên đầu mèo, tia nước rơi tới đầu thì bắn ra. */
let voi = 0, tia = [], bot = 0, rot = 0;   // rot: số tia còn nợ, tính theo giờ để màn hình nhanh chậm gì cũng dày như nhau
/* Máy bàn: treo thẳng trên đầu. Điện thoại: thò từ mép phải vào cho khỏi cắt ngang tên tiệm. Trả về vị trí và hướng phun. */
const viTriVoi = () => { const p = MEO.diem([.768, .05]); if (!S.dt) return [p[0], p[1] - Math.min(MEO.h * .15, 118), 0, 1]; const thap = S.h < 470, x = S.w * (thap ? .91 : .85), y = p[1] + MEO.h * (thap ? .07 : -.035), d = MEO.diem([.775, .11]), q = Math.hypot(d[0] - x, d[1] - y); return [x, y, (d[0] - x) / q, (d[1] - y) / q]; };
function veVoi(c, x, y, k, hx, hy) {
  c.save(); c.translate(x, y); c.rotate(Math.atan2(hy, hx) - Math.PI / 2); c.scale(k, k); c.strokeStyle = '#0b1f6b'; c.lineWidth = 22; c.beginPath(); c.moveTo(0, -900); c.lineTo(0, -22); c.stroke(); c.strokeStyle = '#e8eefc'; c.lineWidth = 14; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(-3, -900); c.lineTo(-3, -24); c.stroke();
  c.lineWidth = 4; c.strokeStyle = '#0b1f6b'; c.fillStyle = '#e8eefc'; c.beginPath(); c.moveTo(-18, -30); c.lineTo(18, -30); c.bezierCurveTo(24, -14, 70, -12, 74, 6); c.lineTo(-74, 6); c.bezierCurveTo(-70, -12, -24, -14, -18, -30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffd21f'; c.beginPath(); c.roundRect(-78, 4, 156, 13, 6); c.fill(); c.stroke(); c.restore();
}
/* Mũ bọt xà phòng trên trán, đi theo đầu. */
const cuc = [[-.62, .1, .3], [-.3, -.08, .4], [.08, -.14, .44], [.42, 0, .36], [.68, .14, .24], [-.1, .16, .4], [.26, .2, .34], [-.46, .24, .24], [-.02, -.42, .27]];
function veMu(c, t) {
  if (bot < .02) return; const p = MEO.diem(MEO.tran), R = MEO.w * .062 * bot; c.save(); c.translate(p[0], p[1] - R * .04);
  for (const [i, m] of [['#9fd6ff', 1.08], ['#ffffff', 1]].entries()) { c.fillStyle = m[0]; c.beginPath(); for (const [k, [x, y, r]] of cuc.entries()) { const n = 1 + Math.sin(t * 2.4 + k * 1.7) * .035; c.moveTo(x * R + r * R * n, y * R); c.arc(x * R, y * R + (i ? 0 : R * .04), r * R * n * m[1], 0, TAU); } c.fill(); }
  c.fillStyle = '#d5efff'; for (const [x, y, r] of cuc) { c.beginPath(); c.arc(x * R + r * R * .2, y * R + r * R * .25, r * R * .5, 0, TAU); c.fill(); }
  c.fillStyle = '#fff'; for (const [x, y, r] of cuc) { c.beginPath(); c.arc(x * R + r * R * .08, y * R + r * R * .1, r * R * .52, 0, TAU); c.fill(); }
  c.restore(); danBong(c, p[0] + R * .5, p[1] - R * .78 + Math.sin(t * 2) * 2, R * .3);
}

/* Tỉa mặt: bộ ria vẽ chạy theo mũi mèo. */
function veRia(p) {
  if (p < .01) return; const m = MEO.diem(MEO.mui), R = MEO.w * MEO.to * .074, u = kep((MEO.mui[0] - MEO.tran[0]) / .085, -1, 1); ct.save(); ct.translate(m[0], m[1] + R * .17); ct.lineCap = ct.lineJoin = 'round';
  for (const [mau, day] of [['#fff', R * .1], ['#0b1f6b', 0]]) { ct.strokeStyle = mau; ct.fillStyle = mau; ct.lineWidth = day;
    for (const c of [-1, 1]) { const g = p * (1 - Math.max(0, u * c) * .68), X = v => v * R * c * g, Y = v => v * R * p; ct.beginPath(); ct.moveTo(0, Y(-.02)); ct.bezierCurveTo(X(.18), Y(-.2), X(.42), Y(-.12), X(.6), Y(.06)); ct.bezierCurveTo(X(.76), Y(.2), X(.98), Y(.06), X(.92), Y(-.14)); ct.bezierCurveTo(X(1.2), Y(.12), X(.96), Y(.44), X(.6), Y(.36)); ct.bezierCurveTo(X(.36), Y(.32), X(.12), Y(.24), 0, Y(.12)); ct.closePath(); if (day) ct.stroke(); ct.fill(); } }
  ct.restore();
}

let ria = 0, riaV = 0;
function dung() {
  if (!doKho() && N) return; N = Math.ceil(S.w / buoc) + 2; TR = S.dt ? 26 : 60; cao = new Float32Array(N); tocDo = new Float32Array(N); muc = mucDich = dich(); vit.x ||= S.w * (S.dt ? .9 : .7); veTuong();
  bong = []; for (let i = 0; i < (S.dt ? 7 : 15); i++) themBong(ngau(0, S.w), ngau(S.h * .1, muc), ngau(S.dt ? 8 : 14, S.dt ? 26 : 54));
}
function canh(dt, t) {
  T = t; const tam = MEO.mon.has('tam'), kv = S.dt ? .5 : kep(S.h / 900, .55, 1.05);
  if (dt) {
    nuoc(dt, t); voi += ((tam ? 1 : 0) - voi) * (1 - Math.exp(-dt * 6)); bot += ((tam ? 1 : 0) - bot) * (1 - Math.exp(-dt * (tam ? 1.6 : 5)));
    if (tro.co && Math.abs(tro.y - matNuoc(tro.x)) < 46) day(tro.x, kep(tro.vy * 9 + Math.abs(tro.vx) * 3, -260, 260));
    const d = matNuoc(vit.x + 30) - matNuoc(vit.x - 30) + nen(vit.x + 30) - nen(vit.x - 30); vit.vx += (d * 5 + (S.w * choDau(t) - vit.x) * .35) * dt; const c = tro.x - vit.x;
    if (Math.abs(c) < 80 && Math.abs(tro.y - matNuoc(vit.x) + 30) < 80) vit.vx = kep(vit.vx + tro.vx * 5 - Math.sign(c) * 40, -520, 520);
    if (Math.abs(vit.vx) > 34) vit.vx *= Math.exp(-dt * 1.1); vit.x += vit.vx * dt; const le = S.dt ? 34 : 80;
    if (vit.x < le || vit.x > S.w - le) { vit.x = kep(vit.x, le, S.w - le); vit.vx *= -.7; day(vit.x, 90); }
    vit.g += (Math.atan2(d, 60) + kep(vit.vx / 1600, -.25, .25) - vit.g) * (1 - Math.exp(-dt * 7)); if (Math.abs(vit.vx) > 14) vit.huong = Math.sign(vit.vx); vit.quay += (vit.huong - vit.quay) * (1 - Math.exp(-dt * 11));
  }
  else vit.x = S.w * choDau(t);
  cs.clearRect(0, 0, S.w, S.h); ct.clearRect(0, 0, S.w, S.h);
  // lớp nước phía sau mèo
  duongNuoc(cs, 260, .7); const g = cs.createLinearGradient(0, muc, 0, S.h); g.addColorStop(0, '#22c8e6e6'); g.addColorStop(1, '#0a86d4f2'); cs.fillStyle = g; cs.fill(); cs.strokeStyle = '#a5f4ff'; cs.lineWidth = 3; cs.stroke();
  // vòi và tia nước
  const [vx0, vy0, hx, hy] = viTriVoi(), lui = (1 - voi) * (S.dt ? 160 : 340), vx = vx0 - hx * lui, vy = vy0 - hy * lui, kq = MEO.w * .125;
  if (voi > .02) veVoi(cs, vx, vy, kv, hx, hy);
  if (dt && voi > .8 && tam) for (rot += dt * (S.dt ? 120 : 240); rot >= 1; rot--) tia.push({ u: ngau(-68, 68) * kv, l: 16 * kv, v: ngau(620, 820), d: ngau(16, 34) * kv + 6 });
  if (!dt && tam) for (let i = 0; i < 22; i++) tia.push({ u: (i / 21 - .5) * 136 * kv, l: 30 * kv + i * 37 % (S.dt ? 24 : 60), v: 0, d: 26 * kv });
  const p = MEO.diem(MEO.tran); ct.strokeStyle = '#e6fbff'; ct.lineCap = 'round'; ct.lineWidth = S.dt ? 2 : 3; ct.globalAlpha = .85; ct.beginPath();
  const pu = -(p[0] - vx) * hy + (p[1] - vy) * hx, pl = (p[0] - vx) * hx + (p[1] - vy) * hy;   // trán mèo tính theo hướng phun
  tia = tia.filter(a => { a.l += a.v * dt; const lech = (a.u - pu) / kq, dinh = pl - 6 + lech * lech * kq * .55, l = Math.min(a.l, dinh), x = vx + hx * l - hy * a.u, y = vy + hy * l + hx * a.u, d = Math.min(a.d, l); ct.moveTo(x, y); ct.lineTo(x - hx * d, y - hy * d);
    if (dt && a.l > dinh) { if (Math.random() < .4) giot.push({ x, y, vx: ngau(-190, 190) - hx * 60, vy: ngau(-230, -90), r: ngau(1.2, S.dt ? 2 : 2.8), s: ngau(.18, .42) }); return false; } return dt > 0; }); ct.stroke(); ct.globalAlpha = 1; if (!dt) tia = [];
  // bong bóng
  bong = bong.filter(b => { if (dt) { b.tuoi += dt; b.vy += (-26 - b.r * .25 - b.vy) * dt * 1.5; b.vx += (Math.sin(t * .9 + b.p) * 16 - b.vx) * dt * 1.6; const dx = b.x - tro.x, dy = b.y - tro.y, q = Math.hypot(dx, dy);
      if (q < b.r + 8) { vo(b); return false; } if (q < b.r + 120) { b.vx += dx / q * 230 * dt; b.vy += dy / q * 230 * dt; } b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < b.tran && b.tuoi > 2) { vo(b); return false; } }
    const c = b.truoc ? ct : cs; danBong(c, b.x, b.y, b.r * Math.min(1, dt ? b.tuoi * 2 + .2 : 1)); return true; });
  if (dt && bong.length < (S.dt ? 6 : 12) + MEO.mon.size * (S.dt ? 2 : 4) && Math.random() < dt * 3.2) { const x = ngau(S.w * .03, S.w * .97), r = ngau(S.dt ? 8 : 12, S.dt ? 26 : 56); themBong(x, matNuoc(x) - r * .4, r); day(x, -40, 1); }
  if (dt) { riaV += (((MEO.mon.has('mat') ? 1 : 0) - ria) * 260 - riaV * 17) * dt; ria = Math.max(0, ria + riaV * dt); }
  veRia(ria); veMu(ct, t);
  // vịt đứng sau lớp nước trước nên phần bụng chìm xuống
  veVit(ct, vit.x, matNuoc(vit.x) + nen(vit.x) + 2, (S.dt ? .52 : 1.05) * kep(S.h / 860, .75, 1.15), vit.g, Math.abs(vit.quay) < .15 ? .15 : vit.quay);
  duongNuoc(ct, 0, 1); const h = ct.createLinearGradient(0, muc, 0, S.h); h.addColorStop(0, '#4fe3f570'); h.addColorStop(1, '#0d8fdd8c'); ct.fillStyle = h; ct.fill(); ct.strokeStyle = '#fff'; ct.lineWidth = S.dt ? 3 : 5; ct.stroke();
  ct.strokeStyle = '#ffffff4d'; ct.lineWidth = S.dt ? 2 : 3; for (let k = 0; k < 9; k++) { const y = muc + 34 + (k * 53 % Math.max(60, S.h - muc - 40)), x = ((k * 397 + t * (k % 2 ? 14 : -11)) % (S.w + 200) + S.w + 200) % (S.w + 200) - 100, l = 26 + k * 17 % 60; ct.beginPath(); ct.moveTo(x, y); ct.quadraticCurveTo(x + l / 2, y + 7 * Math.sin(t + k), x + l, y); ct.stroke(); }
  ct.fillStyle = '#f2feff'; giot = giot.filter(a => { a.s -= dt; a.vy += 980 * dt; a.x += a.vx * dt; a.y += a.vy * dt; if (a.y > matNuoc(kep(a.x, 0, S.w))) { day(a.x, 26, 1); return false; } if (a.s <= 0) return false; ct.beginPath(); ct.arc(a.x, a.y, a.r, 0, TAU); ct.fill(); return true; });
  tro.vx *= .8; tro.vy *= .8;
}
const tinhVe = () => { dung(); muc = dich(); voi = bot = MEO.mon.has('tam') ? 1 : 0; ria = MEO.mon.has('mat') ? 1 : 0; canh(0, 1); };
document.addEventListener('co', () => { dung(); if (MEO.tinh) tinhVe(); });
document.addEventListener('mon', () => { if (MEO.tinh) return tinhVe(); const x = MEO.diem([.6, .9])[0]; day(x, S.dt ? -170 : -330, S.dt ? 5 : 9); });
document.addEventListener('can', () => { if (MEO.tinh) return tinhVe(); day(MEO.diem([.6, .9])[0], ngau(-60, 60), 6); });
document.addEventListener('dien', () => { if (MEO.mon.has('tam')) MEO.dien('nuoc', 1); });
dung(); MEO.tinh ? tinhVe() : chay(canh);
