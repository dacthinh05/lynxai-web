/* Con cừu. Một con dùng cho cả trang: trụi tới đâu, lạnh hay nóng, mặc áo gì, đang gãi hay không là do cảnh truyền vào. */
import { kep, em, PI, THAN } from './len.js';
const HOA = Array.from({ length: 26 }, (_, i) => [30 + (i * 53 % 128), -92 + (i * 71 % 190), 5.5 + i % 3 * 1.6, i]);
/* Lọn lông xếp đầy mình, n là thứ tự tuột: từ mông tới cổ */
const XOP = (() => {
  const x = []; let r = 7; const ng = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (let b = -96; b <= 96; b += 19) for (let a = -146; a <= 146; a += 21) { const X = a + (Math.round(b / 19) % 2 ? 10 : 0) + (ng() - .5) * 9, Y = b + (ng() - .5) * 8, e = (X / 146) ** 2 + (Y / 94) ** 2; if (e > 1) continue; x.push({ x: X, y: Y, s: kep(Math.round(3.6 - (X * .4 + Y * 1.1) / 62 - e * .7), 0, 5), k: Math.floor(ng() * 5), xa: e, tt: X * -1 + (ng() - .5) * 46 - Y * .16 }); }
  [...x].sort((a, b) => a.tt - b.tt).forEach((q, i, m) => { q.n = i / m.length; }); return x.sort((a, b) => b.xa - a.xa + (a.y - b.y) * -.002);
})();

export class Cuu {
  constructor() { this.mat = [0, 0]; this.chop = 2; }

  /* o: { x, y, u, t, dt, tinh, tru, lanh, giat, ho, mau, mauCu, nhuom, mo, mieng, mi, ao, phong, do, gai, chan }
     Trả về chỗ sợi len đang tuột ra khỏi mình nó. */
  ve(but, o) {
    const { c } = but, { x, y, u, t, tinh, tru = 0, lanh = 0, giat = 0, ao = null, phong = 0, gai = 0 } = o, song = tinh ? 0 : 1, run = Math.sin(t * 47) * 2.3 * em(lanh) * song + Math.sin(t * 38) * 2 * gai * song, tho = Math.sin(t * 2) * 1.6 * song;
    const lon = (f, s, k) => but.lon((o.nhuom ?? 1) > f * .92 ? o.mau : o.mauCu, s, k, u); c.save(); c.translate(x, y); c.scale(u, u);
    if (o.bong !== false) { const g = c.createRadialGradient(6, 156, 20, 6, 156, 175); g.addColorStop(0, `rgba(28,14,66,${o.bong ?? .6})`); g.addColorStop(1, 'rgba(28,14,66,0)'); c.save(); c.translate(0, 133); c.scale(1, .15); c.translate(0, -133); c.fillStyle = g; c.fillRect(-190, -40, 390, 390); c.restore(); }
    if (o.chan !== false) { this.chan(c, -62, 1, 0); this.chan(c, 78, 1, 0); this.chan(c, -92, 0, run * 1.4); if (!gai) this.chan(c, 106, 0, -run * 1.4); } c.translate(giat + run * .5, tho * .5);
    const long = (q, keo, them) => { const con = kep((q.n - tru) * 26 + .5); if (con <= 0) return false; const z = 47 * (.45 + .55 * con) * (1 + Math.sin(t * 2 + q.x * .03) * .012 * song) * (them || 1); c.drawImage(lon((q.x + 150) / 300, q.s, q.k), q.x * keo - z / 2 + (1 - con) * 12, q.y * keo - z / 2, z, z); return con < 1; };
    /* lông mọc lại dưới áo: chỉ thấy phần đội ra quanh mép */
    if (phong > .01) for (const q of XOP) if (q.xa > .5) long(q, 1 + .15 * phong, .5 + .5 * phong);
    c.save(); if (phong) c.scale(1 + .04 * phong, 1 + .04 * phong);
    let g = c.createRadialGradient(-40, -54, 10, 0, 0, 165); g.addColorStop(0, '#ffe3d2'); g.addColorStop(.45, '#f7bfa9'); g.addColorStop(.8, '#dc8d85'); g.addColorStop(1, '#9c5566'); c.fillStyle = g; c.fill(THAN);
    c.save(); c.clip(THAN); c.fillStyle = 'rgba(170,84,90,.34)'; for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(-128 + i * 37 % 170, -74 + i * 59 % 148, 1.5, 0, 7); c.fill(); }
    for (const d of o.do || []) { g = c.createRadialGradient(d.x, d.y, 1, d.x, d.y, 26); g.addColorStop(0, `rgba(222,40,48,${.5 * d.a})`); g.addColorStop(1, 'rgba(222,40,48,0)'); c.fillStyle = g; c.fillRect(d.x - 26, d.y - 26, 52, 52); }
    c.strokeStyle = 'rgba(160,74,84,.5)'; c.lineWidth = 2.5; c.lineCap = 'round'; for (const [a, b] of [[-48, 48], [-30, 55], [-12, 58]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 9, b + 6, a + 18, b + 2); c.stroke(); }
    this.quan(c); c.restore();
    if (ao) { const a = but.ao(ao, u); c.drawImage(a, -146, -95, 190, 190); }
    c.restore();
    /* đuôi */
    c.save(); c.translate(136 * (1 + .04 * phong), -34); c.rotate(.5 + Math.sin(t * (giat ? 22 : 5)) * .16 * song); if (tru < .06) { for (const [a, b, q] of [[4, 0, 2], [18, 6, 3], [10, 12, 1]]) c.drawImage(lon(1, q, q), a - 22, b - 22, 44, 44); } else { c.fillStyle = '#eda593'; c.beginPath(); c.ellipse(13, 3, 17, 7, .2, 0, 7); c.fill(); c.drawImage(lon(1, 3, 2), 10, -14, 34, 34); } c.restore();
    /* lông: lọn nào tới lượt thì teo lại rồi tuột */
    let ria = null; if (phong <= .01) for (const q of XOP) if (long(q, 1) && (!ria || q.x > ria[0])) ria = [q.x, q.y];
    if (gai) { c.save(); c.translate(106, 50); c.rotate(.75 + Math.sin(t * 38) * .3 * song); c.translate(-106, -62); this.chan(c, 106, 0, 0); const h = c.createRadialGradient(100, 46, 2, 106, 54, 22); h.addColorStop(0, '#7d5985'); h.addColorStop(1, '#472d52'); c.fillStyle = h; c.beginPath(); c.ellipse(106, 54, 17, 19, 0, 0, 7); c.fill(); c.restore(); }
    c.save(); c.translate(-146 + run * .7, -62); this.dau(but, { ...o, lon, run, nhin: o.nhin ?? (tru > .45 && Math.sin(t * .7) > .35 && !tinh), tam: [(o.mo[0] - x) / u + 146, (o.mo[1] - y) / u + 62] }); c.restore(); c.restore();
    const m = ria || [140 - tru * 250, 30]; return [x + (m[0] + giat) * u, y + m[1] * u];
  }

  chan(c, x, sau, run) { c.save(); c.translate(x + (sau ? 0 : run), 62); const g = c.createLinearGradient(-13, 0, 13, 0); (sau ? ['#2c1c3a', '#1a0f26'] : ['#6b4a72', '#38214a']).forEach((m, i) => g.addColorStop(i, m)); c.fillStyle = g; c.beginPath(); c.moveTo(-14, -10); c.quadraticCurveTo(-10, 40, -9 + run * .5, 76); c.lineTo(11 + run * .5, 76); c.quadraticCurveTo(12, 40, 15, -10); c.fill(); c.fillStyle = '#150b20'; c.beginPath(); c.roundRect(-13 + run * .5, 72, 27, 17, [5, 5, 3, 3]); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-9 + run * .5, 74, 6, 11); c.restore(); }

  quan(c) {
    const qx = 30; let g = c.createLinearGradient(qx, -90, 120, 90); g.addColorStop(0, '#ff5d4a'); g.addColorStop(.5, '#e2322f'); g.addColorStop(1, '#8c1230'); c.fillStyle = g; c.beginPath(); c.moveTo(qx + 6, -100); c.quadraticCurveTo(qx - 12, 0, qx + 8, 100); c.lineTo(170, 100); c.lineTo(170, -100); c.fill();
    for (const [x, y, r, i] of HOA) { c.save(); c.translate(x + 14, y); c.rotate(i); c.fillStyle = i % 3 ? '#fff6e0' : '#ffd23f'; for (let j = 0; j < 5; j++) { c.rotate(PI * .4); c.beginPath(); c.ellipse(0, -r, r * .62, r * .85, 0, 0, 7); c.fill(); } c.fillStyle = i % 3 ? '#ffb31a' : '#e2322f'; c.beginPath(); c.arc(0, 0, r * .5, 0, 7); c.fill(); c.restore(); }
    c.lineWidth = 13; c.strokeStyle = '#fff3dc'; c.beginPath(); c.moveTo(qx + 9, -100); c.quadraticCurveTo(qx - 9, 0, qx + 11, 100); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(120,60,60,.45)'; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]);
    g = c.createRadialGradient(-40, -60, 40, 6, 10, 160); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.45, 'rgba(60,10,50,0)'); g.addColorStop(1, 'rgba(60,10,50,.55)'); c.fillStyle = g; c.fillRect(-150, -110, 320, 230);
  }

  /* Cái đầu, vẽ quanh gốc tọa độ. mieng: null, 'run', 'o', 'cuoi', 'nhai'. mi: mí mắt sụp bao nhiêu. */
  dau(but, o) {
    const { c } = but, { t, dt, tinh, lon, run = 0, lanh = 0, tam, nhin } = o, song = tinh ? 0 : 1, k = Math.min(1, dt * 7 || 1); this.mat[0] += (kep(tam[0], -260, 260) / 260 - this.mat[0]) * k; this.mat[1] += (kep(tam[1], -260, 260) / 260 - this.mat[1]) * k; const mat = this.mat, mieng = o.mieng || (lanh > .35 ? 'run' : ''), l = em(lanh);
    c.save(); c.rotate(-.05 + mat[0] * .05 + Math.sin(t * 1.3) * .018 * song + run * .008);
    for (const b of [1, -1]) { c.save(); c.translate(b * 38 + 6, -22); c.rotate(b * (.42 + l * .3) + Math.sin(t * 1.9 + b) * .04 * song); const h = c.createLinearGradient(0, -14, 0, 16); h.addColorStop(0, '#6b4a72'); h.addColorStop(1, '#2c1c3a'); c.fillStyle = h; c.beginPath(); c.ellipse(b * 27, 2, 32, 13.5, b * .1, 0, 7); c.fill(); c.fillStyle = '#c67f92'; c.beginPath(); c.ellipse(b * 27, 5, 22, 6.5, b * .1, 0, 7); c.fill(); c.restore(); }
    let g = c.createRadialGradient(-14, -26, 6, 0, 8, 86); g.addColorStop(0, '#8d6a94'); g.addColorStop(.4, '#5b3d66'); g.addColorStop(1, '#23142f'); c.fillStyle = 'rgba(28,12,50,.3)'; c.beginPath(); c.ellipse(6, 16, 47, 62, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(0, -56); c.bezierCurveTo(40, -56, 48, -26, 44, 2); c.bezierCurveTo(41, 26, 36, 38, 32, 52); c.bezierCurveTo(26, 74, -26, 74, -32, 52); c.bezierCurveTo(-36, 38, -41, 26, -44, 2); c.bezierCurveTo(-48, -26, -40, -56, 0, -56); c.fill();
    c.fillStyle = 'rgba(255,225,240,.13)'; c.beginPath(); c.ellipse(-13, 24, 12, 27, .15, 0, 7); c.fill(); g = c.createRadialGradient(-6, 44, 3, 0, 52, 32); g.addColorStop(0, '#a5809f'); g.addColorStop(1, 'rgba(91,61,102,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 50, 31, 21, 0, 0, 7); c.fill();
    if (o.nong) for (const b of [-1, 1]) { g = c.createRadialGradient(b * 27, 22, 1, b * 27, 22, 15); g.addColorStop(0, `rgba(255,96,96,${.55 * o.nong})`); g.addColorStop(1, 'rgba(255,96,96,0)'); c.fillStyle = g; c.fillRect(b * 27 - 15, 7, 30, 30); }
    c.fillStyle = '#1c0f27'; for (const b of [-1, 1]) { c.beginPath(); c.ellipse(b * 10, 45, 5, 3.3, b * .5, 0, 7); c.fill(); } c.strokeStyle = '#1c0f27'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
    if (mieng == 'run') { for (let i = 0; i <= 8; i++) c.lineTo(-13 + i * 3.25, 60 + (i % 2 ? 2.6 : -1.6) + Math.sin(t * 40 + i) * .8 * song); c.stroke(); } else if (mieng == 'o') { c.ellipse(0, 60, 6, 5, 0, 0, 7); c.fill(); } else if (mieng == 'cuoi') { c.moveTo(-15, 55); c.quadraticCurveTo(0, 70, 15, 55); c.stroke(); } else if (mieng == 'nhai') { const q = Math.sin(t * 9) * 4 * song; c.ellipse(q, 60, 8, 3.5, 0, 0, 7); c.fill(); } else { c.moveTo(-10, 58); c.quadraticCurveTo(-4, 63, 0, 58); c.quadraticCurveTo(5, 63, 11, 57); c.stroke(); }
    this.chop -= dt || 0; if (this.chop < -.15) this.chop = 2.2 + Math.random() * 3; const nh = this.chop < 0 && !tinh ? 1 : o.mi ?? .42 * (1 - em((lanh - .1) / .4)), lx = nhin ? 1 : mat[0], ly = nhin ? .1 : mat[1];
    for (const b of [-1, 1]) { const x = b * 20, y = -9; g = c.createRadialGradient(x - 4, y - 5, 1, x, y, 16); g.addColorStop(0, '#fff'); g.addColorStop(.7, '#fff6ea'); g.addColorStop(1, '#c7a9bb'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 14.5, 16, 0, 0, 7); c.fill(); c.fillStyle = '#1c0f27'; c.beginPath(); c.arc(x + lx * 6.5, y + ly * 6 + 1, 7.4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + lx * 6.5 - 2.5, y + ly * 6 - 2, 2.4, 0, 7); c.fill(); if (nh > .02) { c.save(); c.beginPath(); c.ellipse(x, y, 15.2, 16.7, 0, 0, 7); c.clip(); c.fillStyle = '#6e4d78'; c.fillRect(x - 17, y - 18, 34, 36 * nh); c.strokeStyle = '#1c0f27'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 17, y - 18 + 36 * nh); c.quadraticCurveTo(x, y - 14.5 + 36 * nh, x + 17, y - 18 + 36 * nh); c.stroke(); c.restore(); } }
    for (const [x, y, q, z] of [[-26, -52, 4, 42], [24, -52, 2, 42], [0, -47, 3, 46], [-12, -66, 5, 44], [14, -66, 4, 42]]) c.drawImage(lon(0, q, q), x - z / 2, y - z / 2, z, z);   // chỏm tóc giữ lại tới cuối
    if (o.nong) for (const [x, y, p] of [[-40, -20, 0], [41, -8, .5], [-36, 24, .8]]) { const f = (t * .5 + p) % 1; c.fillStyle = `rgba(150,220,255,${.95 * Math.sin(f * PI) * o.nong})`; c.beginPath(); c.moveTo(x, y + f * 26 - 9); c.quadraticCurveTo(x + 6, y + f * 26 + 2, x, y + f * 26 + 4); c.quadraticCurveTo(x - 6, y + f * 26 + 2, x, y + f * 26 - 9); c.fill(); }
    c.restore();
    if (l > .05 && !o.khongKhoi) for (let i = 0; i < 3; i++) { const f = (t * .55 + i / 3) % 1; c.fillStyle = `rgba(255,250,255,${.34 * Math.sin(f * PI) * l})`; c.beginPath(); c.arc(-34 - f * 46, 48 - f * 26, 6 + f * 17, 0, 7); c.fill(); }   // thở ra khói
  }
}
