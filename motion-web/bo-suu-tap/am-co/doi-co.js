/* Gò cỏ, hàng rào, khăn vắt trên rào của màn đầu. Nắng tới từ phía trên bên trái, giống con cừu. */
import { SOI, MAU } from './tiem.js';
import { pha, kep, em, PI } from './len.js';
const hat = r => () => (r = r * 16807 % 2147483647) / 2147483647, to = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) }), rgb = (m, a = 1) => `rgba(${m.map(v => Math.round(kep(v, 0, 255)))},${a})`, tron = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const TOI = [31, 30, 74], VUA = [63, 74, 104], SANG = [142, 156, 138], NANG = [226, 212, 168];

/* nét cỏ thon một đầu, cong theo gió */
const la = (g, x, y, dai, w, ngh) => { g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .6 + ngh * .3, y - dai * .6, x + ngh, y - dai); g.quadraticCurveTo(x + w * .8 + ngh * .3, y - dai * .55, x + w, y); };
export const duongGo = (W, y, u) => x => y - 30 * u + Math.sin(x / W * 2.6 + .5) * -15 * u + Math.sin(x / (170 * u) + 1) * 3.5 * u;

/* Vẽ gò cỏ một lần vào một tấm riêng nằm dưới con cừu */
export function veGo(cv, { W, H, D, y, u, sang }) {
  const go = duongGo(W, y, u), tren = Math.floor(y - 90 * u), h = H - tren; cv.width = Math.round(W * D); cv.height = Math.round(h * D); cv.style.cssText = `top:${tren}px;height:${h}px`; const g = cv.getContext('2d'), ng = hat(31); g.scale(D, D); g.translate(0, -tren);
  const n = g.createLinearGradient(0, y - 40 * u, 0, H); n.addColorStop(0, rgb(VUA)); n.addColorStop(.35, rgb(tron(VUA, TOI, .55))); n.addColorStop(1, rgb(TOI)); g.fillStyle = n; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, go(x)); g.lineTo(W, H); g.fill();
  const hang = 30, day = Math.min(H, y + 250 * u); for (let r = 0; r < hang; r++) {
    const f = r / (hang - 1), cao = (7 + 25 * f) * u, w = (.65 + 1.1 * f) * u, buoc = (2.3 + 4.6 * f) * u, lo = Array.from({ length: 7 }, () => new Path2D());
    for (let x = -10 * u; x < W + 10 * u; x += buoc * (.6 + ng() * .8)) { const y0 = go(x), Y = y0 + (day - y0) * f ** 1.35 + (ng() - .5) * 9 * u * (.3 + f), v = Math.sin(x / (120 * u) + r * .7) * .5 + Math.sin(x / (43 * u) - r * 1.3) * .3, gan = Math.exp(-(((x - sang) / (W * .38)) ** 2)); let k = 2.2 + v * 1.3 + gan * 2.1 - f * 2.5 + (ng() - .5) * 2.4; la(lo[kep(Math.round(k), 0, 6)], x, Y + 3 * u, cao * (.55 + ng() * .75), w * (.7 + ng() * .5), (ng() - .32) * cao * .75); }
    lo.forEach((p, k) => { g.fillStyle = rgb(k < 3 ? tron(TOI, VUA, k / 2.4) : tron(VUA, k > 5 ? NANG : SANG, (k - 2) / (k > 5 ? 7 : 4.6)), .92); g.fill(p); });
  }
  for (let i = 0; i < W / (46 * u); i++) { const x = ng() * W, y0 = go(x), Y = y0 + (12 + ng() ** 1.5 * 95) * u, z = (1.5 + (Y - y0) / (75 * u)) * u; g.fillStyle = rgb(ng() < .7 ? [240, 226, 226] : [240, 196, 108], .85); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.257) * z, Y - 9 * u + Math.sin(k * 1.257) * z * .7, z * .7, z * .55, 0, 0, 7); g.fill(); } }
  const s = g.createLinearGradient(0, y + 40 * u, 0, H); s.addColorStop(0, 'rgba(30,24,72,0)'); s.addColorStop(1, 'rgba(30,24,72,.82)'); g.fillStyle = s; g.fillRect(0, y + 40 * u, W, H);
}
/* Vài bụi cỏ sát chân, vẽ sẵn, mỗi khung chỉ nghiêng theo gió */
export function buiCo(D, u) { const ng = hat(97); return [0, 1, 2].map(() => { const a = to(64 * u * D, 50 * u * D), g = a.getContext('2d'); g.scale(u * D, u * D); for (let i = 0; i < 26; i++) { const x = 32 + (ng() - .5) * 34, k = ng(); g.fillStyle = rgb(tron(k < .5 ? TOI : VUA, k < .8 ? VUA : SANG, k)); g.beginPath(); la(g, x, 50, 15 + ng() * 25, 1.25, (x - 32) * .5 + (ng() - .4) * 11); g.fill(); } return a; }); }

/* Một khúc gỗ tròn nằm dọc theo trục x, có thớ, mắt gỗ và rêu */
function go(g, x, y, dai, r, ng, dung) {
  g.save(); g.translate(x, y); if (dung) g.rotate(PI / 2); const h = g.createLinearGradient(0, -r, 0, r), m = dung ? [[0, [92, 74, 110]], [.4, [122, 98, 122]], [.72, [196, 164, 146]], [1, [150, 118, 124]]] : [[0, [206, 176, 152]], [.22, [178, 144, 134]], [.6, [112, 86, 110]], [1, [52, 40, 84]]]; m.forEach(([o, c]) => h.addColorStop(o, rgb(c))); g.fillStyle = h; g.beginPath(); const n = Math.ceil(dai / 14); for (let i = 0; i <= n; i++) g.lineTo(dai * i / n, -r + (ng() - .5) * r * .09); for (let i = n; i >= 0; i--) g.lineTo(dai * i / n, r + (ng() - .5) * r * .09); g.fill(); g.clip();
  for (let i = 0; i < dai * r / 34; i++) { const X = ng() * dai, q = (ng() * 2 - 1) * r, l = (18 + ng() * 70) * r / 12, t = ng() < .6; g.strokeStyle = t ? `rgba(38,24,62,${.10 + ng() * .24})` : `rgba(255,226,200,${.05 + ng() * .15})`; g.lineWidth = (.4 + ng() * 1) * r / 12; g.beginPath(); g.moveTo(X, q); g.quadraticCurveTo(X + l / 2, q + (ng() - .5) * r * .22, X + l, q + (ng() - .5) * r * .1); g.stroke(); }
  for (let i = 0; i < dai / (r * 15); i++) { const X = ng() * dai, q = (ng() - .5) * r; g.strokeStyle = 'rgba(40,24,60,.5)'; for (const k of [.32, .2, .09]) { g.lineWidth = r * .05; g.beginPath(); g.ellipse(X, q, r * k * 1.7, r * k, 0, 0, 7); g.stroke(); } } g.restore();
}
/* Rào: cọc đầu cao hơn để cài que đan, một thanh ngang để vắt khăn. Trả về tấm vẽ sẵn. */
export function veRao({ W, D, x, y, u, r, chan }) {
  const tren = Math.floor(y - 100 * u), h = chan - tren + 14 * u, a = to(W * D, h * D), g = a.getContext('2d'), ng = hat(53); g.scale(D, D); g.translate(0, -tren); const R = 17 * u, dau = y - 84 * u;
  for (let X = x + 430 * u; X < W + 40; X += 430 * u) go(g, X, y - 30 * u, chan - y + 34 * u, R * .86, ng, true);
  go(g, x - R * 1.5, y, W - x + 80, r, ng, false); g.fillStyle = 'rgba(24,14,60,.34)'; g.fillRect(x - R, y + r, W, 5 * u);
  go(g, x, dau, chan - dau + 6 * u, R, ng, true); const d = g.createRadialGradient(x - R * .3, dau - 2 * u, 1, x, dau, R * 1.1); d.addColorStop(0, '#ecd0b0'); d.addColorStop(1, '#a98088'); g.fillStyle = d; g.beginPath(); g.ellipse(x, dau, R, R * .42, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(84,54,80,.5)'; g.lineWidth = .9 * u; for (const k of [.72, .44, .18]) { g.beginPath(); g.ellipse(x, dau, R * k, R * .42 * k, 0, 0, 7); g.stroke(); }
  /* đầu thanh ngang ló ra bên trái cọc, buộc dây thừng */
  for (let i = -2; i < 3; i++) for (const [m, z] of [['#4a3560', 6.4], ['#d9bd98', 4.6]]) { g.strokeStyle = m; g.lineWidth = z * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - R * .94, y - r * .7 + i * 4.4 * u); g.quadraticCurveTo(x, y + r * .5 + i * 4.4 * u, x + R * .94, y - r * .7 + i * 4.4 * u); g.stroke(); }
  return { a, tren, h, dau };
}

/* Khăn vắt trên thanh ngang: mép trên ôm thanh gỗ, thân khăn thả xuống. xe(f): mép dưới lệch ngang, cao(f): nhấc lên khỏi thanh */
export function khanVat(but, { x, y, r, L, R, mau, soi, u, t, xe, cao }) {
  const { c, D } = but, w = 9.2 * SOI[soi][2] * u, n = Math.max(2, Math.round(L / w)), b = L / n, M = MAU[mau][1], tren = y - r * 1.08, H = R * 2 + 6, P = f => [x + L * f, tren - cao(f)], nep = d => Math.sin(d / 47 + 1) * .6 + Math.sin(d / 21) * .25, thong = f => 1 + (nep(L * f / u) * .075 + .02 * Math.sin(f * PI)) * em(f * 5);
  c.save(); c.fillStyle = 'rgba(22,12,58,.34)'; c.beginPath(); for (let i = 0; i <= 30; i++) { const p = P(i / 30); c.lineTo(p[0] + 9 * u, p[1] + 14 * u); } for (let i = 30; i >= 0; i--) { const p = P(i / 30); c.lineTo(p[0] + xe(i / 30) + 11 * u, p[1] + H + 11 * u); } c.fill();
  /* nửa sau của khăn, ló ra dưới mép trước một chút */
  c.fillStyle = pha(M, .40); c.beginPath(); for (let i = 0; i <= 30; i++) { const p = P(i / 30); c.lineTo(p[0], p[1] + 10 * u); } for (let i = 30; i >= 0; i--) { const p = P(i / 30); c.lineTo(p[0] + xe(i / 30) * .7 - 3 * u, p[1] + H * thong(i / 30) + 3 * u); } c.fill(); c.restore();
  const e = P(1); c.save(); c.translate(0, 0); { const m = Math.max(6, Math.round(R / 4.2 / u)); c.lineCap = 'round'; for (let i = 0; i < m; i++) { const f = (i + .5) / m, Y = e[1] + 4 + (H - 8) * f, X = e[0] + xe(1) * f, d = (34 + i % 3 * 5) * u, rung = Math.sin(t * 2.1 + i * .9) * 1.8 * u + xe(1) * .5, xu = (7 + f * 9) * u; for (const [k, z] of [[.46, 6], [.96, 4.4], [1.3, 1.3]]) { c.strokeStyle = pha(M, k); c.lineWidth = z * u; c.beginPath(); c.moveTo(X - 3, Y); c.quadraticCurveTo(X + d * .55, Y + 1, X + d * .92 + rung, Y + xu); c.stroke(); } } } c.restore();
  for (let i = n - 1; i >= 0; i--) { const f = (i + .5) / n, p = P(f), s = xe(f), ds = (xe(Math.min(1, f + .04)) - s) / (6 * u), a = but.hang(mau, i % 2, soi, R, u, Math.round(kep(.1 + ds * 2 + nep(f * L / u) * .6, -.8, 1.6) * 4) / 4), bw = a.width / D, bh = a.height / D; c.save(); c.translate(p[0], p[1]); c.transform(1, 0, s / H, 1, 0, 0); c.drawImage(a, -bw * .5, 0, bw, bh * thong(f)); c.restore(); }
  /* chỗ khăn gập qua thanh gỗ: sáng ở sống, tối ngay bên dưới */
  c.save(); c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...P(i / 30)); for (let i = 30; i >= 0; i--) { const p = P(i / 30); c.lineTo(p[0] + xe(i / 30), p[1] + H * thong(i / 30)); } c.clip(); const g = c.createLinearGradient(0, tren, 0, tren + H); const q = r * 2 / H; g.addColorStop(0, 'rgba(255,246,226,.42)'); g.addColorStop(q * .45, 'rgba(255,246,226,.10)'); g.addColorStop(q * 1.05, 'rgba(40,20,70,.24)'); g.addColorStop(q * 1.7, 'rgba(40,20,70,.06)'); g.addColorStop(1, 'rgba(40,20,70,.22)'); c.fillStyle = g; c.fillRect(x - 40, tren - 80 * u, L + 80, H + 130 * u);
  /* nếp gấp: sống sáng bên trái, khe tối bên phải, càng xuống dưới càng sâu */
  const m = Math.max(8, Math.ceil(L / (9 * u))), day = c.createLinearGradient(x, 0, x + L + xe(1), 0); for (let i = 0; i <= m; i++) { const f = i / m, d = L * f / u, v = nep(d + 7) - nep(d - 7), k = nep(d) * .5 - v * .62; day.addColorStop(f, k > 0 ? `rgba(255,248,232,${Math.min(.42, k * .62)})` : `rgba(34,16,66,${Math.min(.62, -k * .95)})`); } c.fillStyle = day; for (const [q, a] of [[.24, .30], [.42, .32], [.62, .38]]) { c.globalAlpha = a; c.fillRect(x - 40, tren + H * q, L + 80, H * 1.2); } c.restore();
  return e;
}
/* Que đan có bóng gỗ, hột vàng ở đầu */
export function que(c, D, x, y, dai, g0, u) { c.save(); c.translate(x, y); c.rotate(g0); const h = c.createLinearGradient(0, -4 * u, 0, 5 * u), z = 4.6 * u; h.addColorStop(0, '#ffe9bd'); h.addColorStop(.4, '#d9984f'); h.addColorStop(1, '#6d3a24'); c.shadowColor = 'rgba(22,12,58,.45)'; c.shadowBlur = 4 * D; c.shadowOffsetX = 3 * u * D; c.shadowOffsetY = 5 * u * D; c.fillStyle = h; c.beginPath(); c.moveTo(-15 * u, 0); c.lineTo(0, -z); c.lineTo(dai, -z); c.lineTo(dai, z); c.lineTo(0, z); c.fill(); const q = c.createRadialGradient(dai - 3 * u, -4 * u, 1, dai, 0, 11 * u); q.addColorStop(0, '#fff0b8'); q.addColorStop(.4, '#ffc93c'); q.addColorStop(1, '#a86208'); c.fillStyle = q; c.beginPath(); c.arc(dai, 0, 10 * u, 0, 7); c.fill(); c.restore(); }
/* Bóng con cừu đổ trên cỏ, lệch sang phải vì nắng ở bên trái */
export function bongDat(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .1, 0, 0, rx); g.addColorStop(0, `rgba(20,14,54,${a})`); g.addColorStop(.55, `rgba(20,14,54,${a * .62})`); g.addColorStop(1, 'rgba(20,14,54,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
