/* Khoảng Lùi: một thế giới đo bằng mét, vẽ lại mỗi khi máy quay đổi tỉ lệ. Không dùng thư viện ngoài. */
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const PX = 96 / .0254; // số pixel CSS trong một mét thật
const C = { ground: '#b4bcba', road: '#bfc6c4', ink: '#131715', green: '#1fa34a', leaf: '#178a3d', leaf2: '#2db95b', roof: ['#ffffff', '#f7f8f6', '#eef1ee', '#fafbf9'], shade: 'rgba(24,42,40,.235)', soft: '#8b9693', wood: '#d9a766', stone: '#d5dad7' };

/* ================= Khu phố ================= */
let seed = 41; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
const river = [[-425, 760], [-408, 260], [-381, -40], [-300, -250], [-110, -342], [180, -360], [520, -322], [1000, -360]], RW = 384;
const riverDist = (x, y) => { let m = 1e9; for (let i = 1; i < river.length; i++) { const [a, b] = river[i - 1], [c, d] = river[i], ux = c - a, uy = d - b, t = clamp(((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy)); m = Math.min(m, Math.hypot(x - a - ux * t, y - b - uy * t)); } return m; };
const warp = (x, y) => { const r = Math.hypot(x - 2.5, y - 10), A = sm((r - 40) / 300) * 24; return [x + A * (Math.sin(y * .011 + 1.2) + .5 * Math.sin(x * .017 + y * .006)), y + A * (Math.sin(x * .0105) + .4 * Math.sin(y * .019 + 2))]; };
const houses = [], trees = [], boats = [];
{
  const streets = [-640, -505, -372, -268, -152, -58, 74, 166, 290, 384, 520, 640];
  for (let k = 1; k < streets.length; k++) {
    const xa = streets[k - 1] + 5, xb = streets[k] - 5, off = Math.abs(streets[k]) < 80 || streets[k - 1] === -58 ? 0 : rr(-14, 14);
    for (let b = -9; b <= 9; b++) for (const up of [0, 1]) {
      const y0 = b * 44 + off + (up ? -20 : 0), home = b === 0 && !up && xa < 0 && xb > 5;
      const xs = [xa]; let x = xa;
      if (home) { while (x < -6.6) { x += rr(4, 5.7); xs.push(x); } xs.push(0, 5); x = 5; }
      while (x < xb - 7) { x += rnd() < .05 ? rr(10, 17) : rr(3.9, 6.3); xs.push(x); } xs.push(xb);
      for (let i = 1; i < xs.length; i++) {
        const l = xs[i - 1], r = xs[i]; if (r - l < 2) continue; const mine = home && l === 0, cx = (l + r) / 2, cy = y0 + 10, q = warp(cx, cy), rd = riverDist(q[0], q[1]);
        if (!mine && rd < RW / 2 + 17) continue; if (!mine && rnd() < .035) { trees.push([...q, rr(2, 3.4), rnd()]); continue; }
        const back = rnd() < .5 ? 0 : rr(.6, 2.8), ya = up ? y0 + 20 - back : y0 + back, yb = up ? y0 : y0 + 20, g = .05;
        const p = [warp(l + g, ya), warp(r - g, ya), warp(r - g, yb), warp(l + g, yb)]; if (up) p.reverse(), p.push(...p.splice(0, 2)), p.reverse(), p.unshift(p.pop());
        houses.push({ p, back: [warp(l + g, ya), warp(r - g, ya)], front: [warp(l + g, yb), warp(r - g, yb)], f: mine ? 3 : r - l > 9 ? 2 : 1 + Math.floor(rnd() ** 1.25 * 5), c: q, d: Math.hypot(q[0] - 2.5, q[1] - 10), mine, tin: r - l > 9 || rnd() < .17, tone: Math.floor(rnd() * 4), a: rnd(), b: rnd(), dep: Math.abs(yb - ya), yard: rnd() < .93 });
      }
    }
    for (let y = -420; y < 420; y += rr(9, 15)) { const q = warp(streets[k] - 3.2, y); if (riverDist(...q) > RW / 2 + 8 && Math.abs(streets[k]) > 60) trees.push([...q, rr(1.6, 2.9), rnd()]); }
  }
  for (let i = 1; i < river.length; i++) { const [a, b] = river[i - 1], [c, d] = river[i], L = Math.hypot(c - a, d - b), nx = -(d - b) / L, ny = (c - a) / L; for (let t = 0; t < L; t += rr(8, 13)) for (const s of [1, -1]) { const x = a + (c - a) * t / L + nx * s * (RW / 2 + 6), y = b + (d - b) * t / L + ny * s * (RW / 2 + 6); if (riverDist(x, y) > RW / 2 + 3) trees.push([x, y, rr(2, 3.3), rnd()]); } }
  for (const [x, y, a] of [[-262, 128, 1.5], [-236, -34, 1.9], [-330, -168, 2.3], [112, -224, 3.1], [-300, 300, 1.4]]) boats.push([x, y, a]);
  houses.sort((a, b) => a.f - b.f);
}
const MINE = houses.find(h => h.mine), near = houses.filter(h => h.d < 30 && !h.mine);

/* ================= Hình học đổ bóng ================= */
const SUN = [.4, -.33];
/* Bao lồi của tứ giác và bản sao dời theo hướng nắng: đi một vòng, chọn đỉnh gốc hay đỉnh dời. Luôn cùng chiều nên các bóng hợp lại, không khoét nhau. */
function hull(c, p, vx, vy) {
  let A = 0; for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) & 3]; A += a[0] * b[1] - b[0] * a[1]; } const o = A > 0 ? 1 : -1, idx = o > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
  const face = idx.map((v, i) => { const a = p[v], b = p[idx[(i + 1) & 3]]; return (b[1] - a[1]) * vx - (b[0] - a[0]) * vy > 0; }); let first = true;
  const L = (x, y) => { first ? c.moveTo(x, y) : c.lineTo(x, y); first = false; };
  for (let i = 0; i < 4; i++) { const q = p[idx[i]], pre = face[(i + 3) & 3], nxt = face[i]; if (pre && nxt) L(q[0] + vx, q[1] + vy); else if (!pre && !nxt) L(q[0], q[1]); else if (!pre) { L(q[0], q[1]); L(q[0] + vx, q[1] + vy); } else { L(q[0] + vx, q[1] + vy); L(q[0], q[1]); } } c.closePath();
}
const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
const lerpP = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const quadOf = (h, g) => { if (!g) return h.p; const k = 3 / h.dep * g; return [h.back[0], h.back[1], lerpP(h.front[1], h.back[1], k), lerpP(h.front[0], h.back[0], k)]; };

/* ================= Bộ vẽ ================= */
function render(c, w, h, dpr, cam, P) {
  const { s, x: fx, y: fy, ax, ay } = cam, ox = ax * w - fx * s, oy = ay * h - fy * s, px = n => n / s;
  const world = () => c.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr), screen = () => c.setTransform(dpr, 0, 0, dpr, 0, 0), X = x => ox + x * s, Y = y => oy + y * s;
  const vx0 = -ox / s, vy0 = -oy / s, vx1 = vx0 + w / s, vy1 = vy0 + h / s, sun = P.sun ?? 1, rise = P.rise ?? 1;
  screen(); c.fillStyle = C.ground; c.fillRect(0, 0, w, h); world(); c.lineJoin = 'round';
  const seen = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;

  /* ---- sông: bìa cắt lớp như mô hình địa hình ---- */
  if (s < 40) {
    const path = () => { c.beginPath(); c.moveTo(...river[0]); for (let i = 1; i < river.length - 1; i++) { const m = lerpP(river[i], river[i + 1], .5); c.quadraticCurveTo(...river[i], ...(i === river.length - 2 ? river[i + 1] : m)); } };
    [[RW + 9, '#cdd3d1'], [RW, '#a3b2b0'], [RW - 40, '#9cadab'], [RW - 104, '#96a8a7'], [RW - 190, '#90a3a2'], [RW - 292, '#8b9f9e']].forEach(([lw, col]) => { path(); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); });
    for (const [x, y, a] of boats) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(3, -3, 11, 2.6, 0, 0, 7); c.fillStyle = 'rgba(24,40,38,.22)'; c.fill(); c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, -4.4, 12, 0); c.quadraticCurveTo(0, 4.4, -11, 0); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  }
  /* ---- cây ngoài phố ---- */
  const tree = (x, y, r, a, col, hi, sh = 1) => { if (!seen(x, y, r * 3)) return; if (s * r < 7) { c.beginPath(); c.arc(x + r * .7 * sh, y - r * .55 * sh, r, 0, 7); c.fillStyle = C.shade; c.fill(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); return; }
    c.save(); c.translate(x, y); c.rotate(a * 6.3); for (const pass of [0, 1, 2]) { c.beginPath(); for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283, q = r * (.5 + .1 * Math.sin(i * 2.7 + a * 9)), cr = r * (pass === 2 ? .27 : .43); let X0 = Math.cos(t) * q, Y0 = Math.sin(t) * q; if (pass === 0) { const k = a * 6.3, dx = r * .75 * sh, dy = -r * .6 * sh; X0 += dx * Math.cos(-k) - dy * Math.sin(-k); Y0 += dx * Math.sin(-k) + dy * Math.cos(-k); } if (pass === 2) { const k = -a * 6.3; X0 += r * (-.13 * Math.cos(k) - .13 * Math.sin(k)); Y0 += r * (-.13 * Math.sin(k) + .13 * Math.cos(k)); } c.moveTo(X0 + cr, Y0); c.arc(X0, Y0, cr, 0, 7); } if (pass < 2) { c.moveTo(r * .5, 0); c.arc(0, 0, r * .5, 0, 7); } c.fillStyle = pass === 0 ? C.shade : pass === 1 ? col : hi; c.fill(); } c.restore(); };
  if (s < 60) for (const t of trees) tree(t[0], t[1], t[2], t[3], '#dfe5e2', '#f2f5f3');

  /* ---- nhà, từ thấp lên cao để bóng nhà cao phủ mái nhà thấp ---- */
  if (s < 900) {
    const lv = [[], [], [], [], [], []]; for (const q of houses) if (!q.mine && seen(q.c[0], q.c[1], 26)) lv[q.f - 1].push(q);
    const gOf = q => P.wave ? sm((P.wave * 330 - q.d) / 46) * (q.yard ? 1 : 0) : 0, up = q => rise >= 1 ? 1 : sm((rise * 760 - q.d) / 190);
    if (P.wave) { c.beginPath(); for (const L of lv) for (const q of L) if (gOf(q) > .02) { const a = quadOf(q, gOf(q)); poly(c, [a[3], a[2], q.front[1], q.front[0]]); } c.fillStyle = C.green; c.fill(); }
    lv.forEach((L, i) => {
      if (!L.length) return; c.beginPath(); for (const q of L) { const H = (i + 1) * 3.3 * sun * up(q); if (H > .1) hull(c, quadOf(q, gOf(q)), SUN[0] * H, SUN[1] * H); } c.fillStyle = C.shade; c.fill('nonzero');
      for (let t = 0; t < 4; t++) { c.beginPath(); for (const q of L) if (q.tone === t) poly(c, quadOf(q, gOf(q))); c.fillStyle = C.roof[t]; c.fill(); if (s > 1.4) { c.strokeStyle = 'rgba(19,23,21,.34)'; c.lineWidth = px(s > 5 ? .9 : .5); c.stroke(); } }
      if (s > 4) for (const q of L) roofBits(q, quadOf(q, gOf(q)), i);
    });
    if (P.wave) for (const L of lv) for (const q of L) { const g = gOf(q); if (g > .3 && q.a > .22) { const m = lerpP(lerpP(q.front[0], q.front[1], .3 + q.b * .4), lerpP(q.back[0], q.back[1], .5), 1.5 / q.dep); tree(m[0], m[1], (1.2 + q.b * .9) * sm((g - .3) / .7), q.a, C.leaf, C.leaf2); } }
  }
  function roofBits(q, p, i) {
    const at = (u, v) => lerpP(lerpP(p[0], p[1], u), lerpP(p[3], p[2], u), v), a = clamp((s - 4) / 3); c.globalAlpha = a;
    if (q.tin) { c.beginPath(); poly(c, [at(.5, 0), at(1, 0), at(1, 1), at(.5, 1)]); c.fillStyle = 'rgba(40,60,56,.13)'; c.fill(); c.beginPath(); for (let v = .03; v < 1; v += .034) { c.moveTo(...at(0, v)); c.lineTo(...at(1, v)); } c.strokeStyle = 'rgba(19,23,21,.13)'; c.lineWidth = px(.8); c.stroke(); }
    else {
      const w = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), e = .22 / w; c.beginPath(); poly(c, [at(e, .015), at(1 - e, .015), at(1 - e, .985), at(e, .985)]); c.strokeStyle = 'rgba(19,23,21,.3)'; c.lineWidth = px(.8); c.stroke();
      const v = .1 + q.a * .5, t = [at(.08, v), at(.6, v), at(.6, v + .22), at(.08, v + .22)]; c.beginPath(); hull(c, t, SUN[0] * 2.4 * sun, SUN[1] * 2.4 * sun); c.fillStyle = C.shade; c.fill(); c.beginPath(); poly(c, t); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = 'rgba(19,23,21,.4)'; c.stroke();
      const b = at(.76, v + .08), R = .55; c.beginPath(); c.arc(b[0] + .7, b[1] - .6, R, 0, 7); c.fillStyle = C.shade; c.fill(); c.beginPath(); c.arc(b[0], b[1], R, 0, 7); c.fillStyle = '#d3dad7'; c.fill(); c.stroke();
    } c.globalAlpha = 1;
  }

  /* ---- căn nhà của trang ---- */
  const lui = P.lui, fr = 20 - 3 * lui, bk = 2 * lui, roof = 1 - P.cut, R = (x, y, a, b) => c.rect(x, y, a, b);
  if (s < 5000) {
    const H = 9.9 * sun * (rise >= 1 ? 1 : sm(rise * 4));
    c.fillStyle = C.green; c.fillRect(0, 0, 5, 20);
    if (s > 30) paving();
    c.save(); c.beginPath(); R(0, 0, 5, 20); c.clip(); c.beginPath(); for (const q of near) hull(c, q.p, SUN[0] * q.f * 3.3 * sun * .55, SUN[1] * q.f * 3.3 * sun * .55); c.fillStyle = 'rgba(8,46,22,.26)'; c.fill('nonzero'); c.restore();
    const cw = 2.1 * lui, x0 = 4.8 - cw, y0 = 10.1 - 1.5 * lui, ch = 3 * lui;
    if (roof > .01) {
      c.globalAlpha = roof; if (H > .1) { c.save(); c.beginPath(); R(vx0, vy0, vx1 - vx0, vy1 - vy0); if (cw > .02) { R(x0, y0, cw, ch); } c.clip('evenodd'); c.beginPath(); hull(c, [[0, bk], [5, bk], [5, fr], [0, fr]], SUN[0] * H, SUN[1] * H); c.fillStyle = C.shade; c.fill(); c.restore(); }
      c.beginPath(); R(0, bk, 5, fr - bk); if (cw > .02) R(x0, y0, cw, ch); c.fillStyle = '#fff'; c.fill('evenodd'); c.lineWidth = px(s > 5 ? 1.6 : 1); c.strokeStyle = C.ink; c.stroke();
      if (cw > .02) { c.save(); c.beginPath(); R(x0, y0, cw, ch); c.clip(); c.beginPath(); R(x0 - 9, y0 - 9, cw + 18, ch + 18); const m = 1.35; R(x0 + SUN[0] * m, y0 + SUN[1] * m, cw, ch); c.fillStyle = 'rgba(6,40,18,.42)'; c.fill('evenodd'); c.restore(); }
      if (s > 5) { c.lineWidth = px(1); c.strokeStyle = 'rgba(19,23,21,.4)'; c.beginPath(); R(.22, bk + .22, 4.56, fr - bk - .44); c.stroke(); const t = [[.5, 5.2], [2.7, 5.2], [2.7, 8.4], [.5, 8.4]]; c.beginPath(); hull(c, t, SUN[0] * 2.4 * sun, SUN[1] * 2.4 * sun); c.fillStyle = C.shade; c.fill(); c.beginPath(); poly(c, t); c.fillStyle = '#fff'; c.fill(); c.stroke(); }
      c.globalAlpha = 1;
    }
    if (P.cut > .01) { c.globalAlpha = P.cut; plan(); c.globalAlpha = 1; }
    if (lui > .3 && s < 700) { const g = sm((lui - .3) / .7); c.globalAlpha = s > 200 ? clamp((700 - s) / 400) : 1; tree(1.25, 18.55, 1.32 * g, .3, C.leaf, C.leaf2, .5); tree(3.95, 9.5, .82 * g, .7, C.leaf, C.leaf2, .4); tree(.95, .95, .72 * g, .52, C.leaf, C.leaf2, .4); c.globalAlpha = 1; }
    if (s < 60) { c.strokeStyle = C.ink; c.lineWidth = px(s < 4 ? 2 : 2.4); if (s > 5) c.setLineDash([px(9), px(4), px(2), px(4)]); c.strokeRect(0, 0, 5, 20); c.setLineDash([]); }
  }

  function paving() {                                  // gạch thẻ sân trước, cỏ mọc ở mạch
    const a = clamp((s - 30) / 60); c.globalAlpha = a; c.save(); c.beginPath(); R(2.55, 17, 2.35, 3); c.clip(); c.fillStyle = '#c9d2cd'; const bw = .24, bh = .12, g = .013;
    c.beginPath(); for (let r = 0, y = 17.0; y < 20; y += bh, r++) { if (y > vy1 || y + bh < vy0) continue; for (let x = 2.55 - (r % 2 ? bw / 2 : 0); x < 4.95; x += bw) if (x < vx1 && x + bw > vx0) R(x, y, bw - g, bh - g); } c.fill(); c.restore(); c.globalAlpha = 1;
  }
  function hatch(x, y, a, b, gap, col, lw = 1, dir = 1) { c.save(); c.beginPath(); R(x, y, a, b); c.clip(); c.beginPath(); for (let t = -b; t < a + b; t += gap) { c.moveTo(x + t, dir > 0 ? y + b : y); c.lineTo(x + t + b, dir > 0 ? y : y + b); } c.strokeStyle = col; c.lineWidth = px(lw); c.stroke(); c.restore(); }
  function plan() {
    const det = clamp((s - 100) / 90), base = c.globalAlpha;
    c.beginPath(); R(.1, 2.1, 4.8, 14.8); R(2.7, 8.6, 2.1, 3); c.fillStyle = '#fdfdfb'; c.fill('evenodd');
    c.beginPath(); c.strokeStyle = `rgba(19,23,21,${s > 200 ? .3 : .13})`; c.lineWidth = px(s > 200 ? 1.4 : 1); for (let x = .4; x < 4.8; x += .6) { c.moveTo(x, 11.7); c.lineTo(x, 16.8); } for (let y = 12; y < 16.8; y += .6) { c.moveTo(.2, y); c.lineTo(4.8, y); } c.stroke();
    /* bóng tường đổ lên sàn */
    const walls = [[0, 2, .2, 15], [4.8, 2, .2, 15], [.2, 2, .7, .2], [1.8, 2, 1.2, .2], [4.5, 2, .3, .2], [.2, 16.8, .35, .2], [2.85, 16.8, .22, .2], [4.13, 16.8, .67, .2], [3.1, 2.2, .1, .5], [3.1, 3.5, .1, .5], [3.1, 3.9, 1.7, .1], [.2, 8.5, .1, .1], [2.6, 8.5, .1, .2], [2.6, 11.5, .1, .2], [2.6, 8.5, 2.2, .1], [0, 17, .1, 3], [4.9, 17, .1, 3], [0, 0, .1, 2], [4.9, 0, .1, 2], [0, 0, 5, .1]];
    c.beginPath(); for (const [x, y, a, b] of walls) hull(c, [[x, y], [x + a, y], [x + a, y + b], [x, y + b]], .3, -.24); c.fillStyle = 'rgba(24,40,38,.12)'; c.fill('nonzero');
    c.lineWidth = px(1.3); c.strokeStyle = C.ink; const line = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }, box = (x, y, a, b, r = 0, f = '#fff') => { c.beginPath(); r ? c.roundRect(x, y, a, b, r) : R(x, y, a, b); c.fillStyle = f; c.fill(); c.stroke(); };
    if (s < 420) {
      box(.75, 12.7, 2.3, 2.9, 0, '#eef1ee'); box(.3, 12.75, .92, 2.8, .1); box(.3, 12.75, .26, 2.8, .08); line(.56, 13.7, 1.22, 13.7); line(.56, 14.62, 1.22, 14.62);
      box(1.72, 13.4, .72, 1.4, .06); c.save(); c.translate(3.35, 14.1); c.rotate(-.25); box(-.38, -.4, .76, .8, .16); box(.16, -.4, .22, .8, .1); c.restore(); box(4.42, 12.4, .36, 2.6);
      for (let i = 0; i < 6; i++) box(i % 2 ? 2.02 : .98, 5.55 + Math.floor(i / 2) * .68, .42, .44, .08); box(1.36, 5.4, .72, 2.1, .04);
      box(.2, 2.4, .6, 2.6); box(.27, 3.0, .44, .62, .05); [[.38, 4.12], [.62, 4.12], [.38, 4.5], [.62, 4.5]].forEach(q => { c.beginPath(); c.arc(...q, .09, 0, 7); c.stroke(); }); box(.2, 5.0, .66, .7);
      box(4.05, 2.32, .62, .4, .04); c.beginPath(); c.ellipse(4.36, 2.98, .2, .28, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); box(3.3, 2.32, .52, .42, .08);
      for (let i = 0; i <= 11; i++) line(.2, 8.6 + i * .262, 1.35, 8.6 + i * .262); for (let i = 0; i <= 8; i++) line(1.42, 8.9 + i * .262, 2.56, 8.9 + i * .262); line(1.38, 8.6, 1.38, 11.5); line(.78, 11.3, .78, 8.75, 1.98, 8.75, 1.98, 11.0); line(1.88, 10.8, 1.98, 11.02, 2.08, 10.8);
      if (s < 150) moto(3.3, 18.45, .1);
      c.beginPath(); c.arc(.9, 2.2, .9, 0, 1.571); c.lineTo(.9, 2.2); c.lineWidth = px(1); c.stroke(); c.beginPath(); c.arc(3.15, 2.7, .8, 0, 1.571); c.stroke(); line(3.15, 2.7, 3.95, 2.7);
      c.lineWidth = px(1.4); [[.55, 16.86, 2.85, 16.86], [.55, 16.93, 2.85, 16.93], [3, 2.07, 4.5, 2.07], [3, 2.13, 4.5, 2.13], [2.63, 8.7, 2.63, 11.5], [2.67, 8.7, 2.67, 11.5], [2.7, 11.6, 4.8, 11.6], [2.7, 11.66, 4.8, 11.66]].forEach(l => line(...l)); c.setLineDash([.1, .05]); line(.1, 19.95, 4.9, 19.95); c.setLineDash([]);
    }
    c.fillStyle = C.ink; c.globalAlpha = base * (1 - det); c.beginPath(); for (const q of walls) R(...q); c.fill(); c.globalAlpha = base;
    if (det > 0) detail(det, base);
    leaf(det, base);
  }
  function moto(x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = px(1.2); c.fillStyle = C.ink; c.beginPath(); c.roundRect(-.06, -.95, .12, .55, .06); c.roundRect(-.07, .4, .14, .55, .07); c.fill(); c.beginPath(); c.moveTo(-.16, -.5); c.quadraticCurveTo(-.24, -.1, -.17, .2); c.quadraticCurveTo(-.15, .75, 0, .8); c.quadraticCurveTo(.15, .75, .17, .2); c.quadraticCurveTo(.24, -.1, .16, -.5); c.quadraticCurveTo(0, -.72, -.16, -.5); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.roundRect(-.13, -.1, .26, .72, .1); c.fillStyle = '#30403b'; c.fill(); c.beginPath(); c.moveTo(-.35, -.4); c.quadraticCurveTo(0, -.55, .35, -.4); c.lineWidth = px(2); c.stroke(); c.restore(); }

  /* ---- chi tiết cửa: tường gạch, vữa, khuôn thép, ngưỡng đá ---- */
  function detail(a, base) {
    c.globalAlpha = base * a;
    for (const [x, y, w0, h0] of [[2.85, 16.8, .22, .2], [4.13, 16.8, .87, .2], [4.8, 15, .2, 1.8], [0, 16.8, .55, .2], [0, 15, .2, 1.8]]) { c.fillStyle = '#eceeeb'; c.fillRect(x, y, w0, h0); const m = .016, v = h0 > .5; c.fillStyle = '#c96f4c'; v ? c.fillRect(x + m, y, w0 - 2 * m, h0) : c.fillRect(x + m, y + m, w0 - 2 * m, h0 - 2 * m); hatch(x + m, y + (v ? 0 : m), w0 - 2 * m, h0 - (v ? 0 : 2 * m), .016, 'rgba(70,20,6,.6)', s > 1000 ? 2 : 1); c.beginPath(); if (v) for (let t = y + .1; t < y + h0; t += .09) { c.moveTo(x + m, t); c.lineTo(x + w0 - m, t); } else for (let t = x + .1; t < x + w0 - m; t += .19) { c.moveTo(t, y + m); c.lineTo(t, y + h0 - m); } c.strokeStyle = '#eceeeb'; c.lineWidth = .011; c.stroke(); c.strokeStyle = C.ink; c.lineWidth = px(2.6); c.strokeRect(x, y, w0, h0); }
    /* ngưỡng đá */
    c.fillStyle = C.stone; c.fillRect(3.07, 16.78, 1.06, .33); c.save(); c.beginPath(); R(3.07, 16.78, 1.06, .33); c.clip(); c.fillStyle = 'rgba(19,23,21,.3)'; c.beginPath(); for (let i = 0; i < 420; i++) { const x = 3.07 + (i * .6180339 % 1) * 1.06, y = 16.78 + (i * .7548776 % 1) * .33, r = .0008 + (i % 5) * .0004; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); c.strokeStyle = 'rgba(19,23,21,.4)'; c.lineWidth = px(1.2); c.beginPath(); for (const y of [17.055, 17.067, 17.079]) { c.moveTo(3.07, y); c.lineTo(4.13, y); } c.stroke(); c.restore(); c.strokeStyle = C.ink; c.lineWidth = px(1.8); c.strokeRect(3.07, 16.78, 1.06, .33);
    /* khuôn thép hộp */
    for (const x of [3.07, 4.08]) { c.fillStyle = '#fff'; c.fillRect(x, 16.84, .05, .12); c.lineWidth = Math.max(px(2), .003); c.strokeRect(x + .0015, 16.8415, .047, .117); }
    /* vách kính bên trái */
    c.fillStyle = 'rgba(126,176,176,.42)'; for (const y of [16.872, 16.9]) { c.fillRect(.55, y, 2.3, .01); c.lineWidth = px(1.4); c.strokeRect(.55, y, 2.3, .01); }
    c.globalAlpha = base;
  }
  /* ---- cánh cửa và tay nắm: gốc ở bản lề, u chạy về phía ổ khóa, v hướng ra sân ---- */
  function leaf(det, base) {
    const T = .042, Wd = .9; c.save(); c.translate(4.075, 16.93); c.rotate(Math.PI + P.door); c.scale(1, -1);
    if (s < 200 || P.door > .02) { c.globalAlpha = base * (s < 200 ? 1 : clamp(P.door * 2)); c.beginPath(); c.arc(0, 0, Wd, 0, -(P.door - Math.PI / 2) * 0 - 0 + (P.door)); c.strokeStyle = C.ink; c.lineWidth = px(1); c.setLineDash([px(6), px(4)]); c.beginPath(); c.arc(0, 0, Wd, Math.min(0, P.door), Math.max(0, P.door)); c.stroke(); c.setLineDash([]); c.globalAlpha = base; }
    if (s > 200) { c.shadowColor = 'rgba(19,30,26,.45)'; c.shadowBlur = .02 * s * dpr; c.shadowOffsetX = .009 * s * dpr; c.shadowOffsetY = -.007 * s * dpr; }
    c.beginPath(); R(0, -T, Wd, T); c.fillStyle = det > 0 ? C.wood : '#fff'; c.fill(); c.shadowColor = 'transparent';
    if (det > 0) {
      c.globalAlpha = base * det; c.save(); c.beginPath(); R(0, -T, Wd, T); c.clip();
      const vis = s > 900; c.lineWidth = Math.max(px(.7), .0006);       // thớ gỗ ở mặt cắt
      for (const [u0, u1, k] of [[0, .11, 0], [.11, .72, 1], [.72, .9, 2]]) { c.fillStyle = k === 1 ? '#e6bd84' : k ? '#d39d57' : '#cf9a55'; c.fillRect(u0, -T, u1 - u0, T); c.beginPath(); if (k === 1) for (let i = 0; i < 11; i++) { const v = -T + T * (i + .5) / 11; c.moveTo(u0, v); for (let u = u0; u <= u1 + .01; u += .03) c.lineTo(u, v + .0011 * Math.sin(u * 31 + i * 1.7) + .0008 * Math.sin(u * 83 + i)); } else for (let i = 1; i < (vis ? 34 : 14); i++) { const r = i * (vis ? .0056 : .013); c.moveTo((k ? .83 : .05) + r, .034); c.ellipse(k ? .83 : .05, .034, r, r * .86 + .0012 * Math.sin(i * 2.1), 0, 0, 6.2832); } c.strokeStyle = 'rgba(104,54,10,.42)'; c.stroke(); }
      c.strokeStyle = '#5b3410'; c.lineWidth = Math.max(px(1.2), .0005); for (const u of [.11, .72]) { c.beginPath(); c.moveTo(u, 0); c.lineTo(u, -T * .34); c.lineTo(u + (u < .5 ? .014 : -.014), -T * .34); c.lineTo(u + (u < .5 ? .014 : -.014), -T * .66); c.lineTo(u, -T * .66); c.lineTo(u, -T); c.stroke(); }
      c.restore(); c.globalAlpha = base;
    }
    c.strokeStyle = C.ink; c.lineWidth = px(det > 0 ? 2.4 : 1.6); c.strokeRect(0, -T, Wd, T);
    if (det > 0) { c.globalAlpha = base * det; handle(T, Wd); c.globalAlpha = base; }
    c.restore();
  }
  function handle(T, Wd) {
    const U = .845, metal = (pts, wd, cols) => { c.lineCap = 'round'; cols.forEach(([k, off, col]) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1] + off * wd); if (pts.length === 4) c.bezierCurveTo(pts[1][0], pts[1][1] + off * wd, pts[2][0], pts[2][1] + off * wd, pts[3][0], pts[3][1] + off * wd); else c.lineTo(pts[1][0], pts[1][1] + off * wd); c.lineWidth = wd * k; c.strokeStyle = col; c.stroke(); }); c.lineCap = 'butt'; };
    /* ổ khóa trong lòng cánh */
    c.fillStyle = '#c4cbc8'; c.fillRect(U - .045, -T + .011, .1, T - .022); c.strokeStyle = C.ink; c.lineWidth = px(1.6); c.strokeRect(U - .045, -T + .011, .1, T - .022); c.fillStyle = '#eef1ee'; c.fillRect(U + .055, -T + .014, .012, T - .028); c.strokeRect(U + .055, -T + .014, .012, T - .028); c.fillStyle = '#8f9895'; c.fillRect(U - .0045, -T, .009, T); c.strokeRect(U - .0045, -T, .009, T);
    const brass = [[1, 0, '#5a3b08'], [.94, 0, '#8a5f14'], [.82, -.03, '#b98526'], [.66, -.07, '#d8a63e'], [.46, -.12, '#ecc566'], [.24, -.17, '#fbe3a0'], [.09, -.2, '#fff8df']];
    for (const f of [1, -1]) {
      c.save(); c.translate(U, f > 0 ? 0 : -T); c.scale(1, f);
      c.shadowColor = 'rgba(40,24,4,.5)'; c.shadowBlur = .016 * s * dpr; c.shadowOffsetX = .012 * s * dpr; c.shadowOffsetY = -.009 * s * dpr;
      c.beginPath(); c.moveTo(0, .008); c.lineTo(0, .046); c.bezierCurveTo(0, .062, -.012, .06, -.03, .058); c.lineTo(-.118, .053); c.lineWidth = .02; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#5a3b08'; c.stroke(); c.shadowColor = 'transparent';
      const g = c.createLinearGradient(-.026, 0, .026, 0); [[0, '#6b480c'], [.16, '#e9c163'], [.3, '#fff3cf'], [.46, '#cf9a34'], [.85, '#94660f'], [1, '#5a3b08']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.beginPath(); c.roundRect(-.026, 0, .052, .008, [0, 0, .002, .002]); c.fill(); c.strokeStyle = '#3d2703'; c.lineWidth = px(1.3); c.stroke();
      const sweep = [[1, 0, '#5a3b08'], [.93, 0, '#8a5f14'], [.8, -.04, '#b98526'], [.62, -.09, '#d8a63e'], [.42, -.14, '#ecc566'], [.21, -.19, '#fbe3a0'], [.08, -.22, '#fff8df']];
      c.lineCap = 'round'; c.lineJoin = 'round'; for (const [k, o, col] of sweep) { const e = .02 * o; c.beginPath(); c.moveTo(e, .012); c.lineTo(e, .044 + e); c.bezierCurveTo(e, .06 + e, -.012, .0595 + e, -.03, .058 + e); c.lineTo(-.118, .053 + e); c.lineWidth = .02 * k; c.strokeStyle = col; c.stroke(); } c.lineCap = 'butt'; c.lineJoin = 'round'; c.restore();
    }
    c.strokeStyle = C.ink;
  }

  /* ---- chữ và đường kích thước, luôn cùng cỡ trên màn ---- */
  screen(); const small = w < 700, F = (z, b = 500) => `${b} ${z}px Familjen,sans-serif`;
  const text = (t, x, y, a = 1, z = small ? 14 : 16, al = 'center', bg) => { if (a <= .02) return; c.globalAlpha = a; c.font = F(z); c.textAlign = al; c.textBaseline = 'middle'; const u = X(x), v = Y(y); if (bg) { const m = c.measureText(t).width + 12; c.fillStyle = bg; c.fillRect(u - (al === 'center' ? m / 2 : 6), v - z * .72, m, z * 1.44); } c.fillStyle = C.ink; c.fillText(t, u, v + z * .06); c.globalAlpha = 1; };
  const dim = (x1, y1, x2, y2, ox1, oy1, t, a = 1) => { if (a <= .02) return; c.globalAlpha = a; const A = [X(x1) + ox1, Y(y1) + oy1], B = [X(x2) + ox1, Y(y2) + oy1], ver = Math.abs(A[0] - B[0]) < 1; c.strokeStyle = C.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X(x1), Y(y1)); c.lineTo(A[0] + Math.sign(ox1) * 6, A[1] + Math.sign(oy1) * 6); c.moveTo(X(x2), Y(y2)); c.lineTo(B[0] + Math.sign(ox1) * 6, B[1] + Math.sign(oy1) * 6); c.moveTo(...A); c.lineTo(...B); for (const q of [A, B]) { c.moveTo(q[0] - 5, q[1] + 5); c.lineTo(q[0] + 5, q[1] - 5); } c.stroke(); c.font = F(small ? 14 : 16, 600); const m = c.measureText(t).width + 12, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; c.save(); c.translate(mx, my); if (ver) c.rotate(-Math.PI / 2); c.fillStyle = '#fff'; c.fillRect(-m / 2, -12, m, 24); c.fillStyle = C.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 1); c.restore(); c.globalAlpha = 1; };
  if (P.notes === 0) return; const k = small ? 24 : 34, on = (a, b, c1, d) => clamp((s - a) / (b - a)) * (1 - clamp((s - c1) / (d - c1)));
  const n0 = P.lot || 0; if (n0 > 0) { const a = X(2.5), b = Y(0); c.globalAlpha = n0; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(a, b); c.lineTo(a, b - 46); c.stroke(); c.globalAlpha = 1; text('Lô 5 × 20 m', 2.5, -58 / s, n0, small ? 15 : 17, 'center', '#fff'); }
  const n1 = on(5, 7, 26, 30) * (1 - P.cut); if (n1 > 0) { dim(0, 20, 5, 20, 0, k, '5 m', n1 * clamp((s - 6) / 6)); dim(0, 0, 0, 20, -k, 0, '20 m', n1); }
  if (lui > .55 && P.cut < .5) { const a = clamp((lui - .55) / .4) * on(11, 15, 300, 400) * (1 - P.cut * 2); dim(5, fr, 5, 20, k, 0, '3 m', a); dim(5, 0, 5, bk, k, 0, '2 m', a); dim(5, y00(lui), 5, y00(lui) + 3 * lui, k, 0, '3 m', a); }
  const n2 = P.cut * (small ? on(11, 16, 90, 160) : on(15, 23, 90, 160)); if (n2 > 0) { text('Phòng khách', 3.2, 16.15, n2, small ? 13.5 : 15, 'center', '#fdfdfb'); text('Bếp', 3.5, 7.7, n2, small ? 13.5 : 15, 'center', '#fdfdfb'); text('WC', 3.55, 4.35, n2, small ? 13.5 : 15); text('Giếng trời', 3.75, 11.05, n2, small ? 13.5 : 15, 'center', C.green); text('Sân trước', 2.5, 19.55, n2, small ? 13.5 : 15, 'center', C.green); text('Sân sau', 3.2, 1.0, n2, small ? 13.5 : 15, 'center', C.green); }
  const n3 = P.cut * on(210, 330, 900, 1500); if (n3 > 0) { dim(3.07, 17.11, 4.13, 17.11, 0, k + 26, 'Ngưỡng đá 1.060', n3); dim(4.13, 16.8, 4.13, 17.0, small ? 60 : 190, 0, '200', n3); text('Trong nhà', 3.6, 16.12, n3); if (!small) text('Sân trước', 3.6, 17.62, n3, 16, 'center', '#c9d2cd'); }
  const n4 = P.cut * on(1700, 2500, 9e9, 9e9 + 1); if (n4 > 0) { const lx = 4.075 - .845; dim(lx - .01, 16.993, lx + .128, 16.993, 0, k + (small ? 12 : 40), '130 mm', n4); dim(lx + .19, 16.888, lx + .19, 16.93, small ? 14 : 60, 0, '42', n4); }
}
const y00 = l => 10.1 - 1.5 * l;

/* ================= Máy quay theo cuộn ================= */
const cv = $('#ve'), cx = cv.getContext('2d', { alpha: false }), box = $('#scale'), tl = $('#tl'), met = $('#met'), barM = $('.bar-m');
const cards = $$('.stop:not(.last) .khung');
let W = 1, H = 1, D = 1, small = false, cams = [], marks = [], oTiLe = [], last;
const STOP = {
  pho: () => small ? cam(2500, 2.5, 10, .62, .74) : cam(2000, 2.5, 10, .74, .56),
  hem: () => small ? cam(500, 2.5, 10, .5, .33) : cam(500, 2.5, 10, .69, .5),
  lui: () => small ? cam(230, 2.5, 10.6, .5, .32) : cam(200, 2.5, 10, .3, .5),
  nha: () => { const N = small ? 172 : Math.max(100, PX * 22 / (H * .96)); return small ? cam(N, 2.5, 9.6, .5, .315) : cam(N, 2.5, 10.1, .69, .5); },
  cua: () => small ? cam(17, 3.6, 16.86, .5, .33) : cam(10, 3.6, 16.8, .32, .5),
  nam: () => small ? cam(1.75, 3.283, 16.94, .5, .31) : cam(W < 1100 ? 1.35 : 1, 3.283, 16.935, .7, .5),
  phoxanh: () => small ? cam(1500, 2.5, 20, .5, .4) : cam(1000, 2.5, 20, .56, .42)
};
const cam = (N, x, y, ax, ay) => ({ s: PX / N, x, y, ax, ay });
function between(a, b, t) {     // nội suy theo log tỉ lệ; tâm đi theo 1/s nên điểm đích đứng yên khi phóng
  const s = Math.exp(mix(Math.log(a.s), Math.log(b.s), t)), k = Math.abs(a.s - b.s) < 1e-6 ? t : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
  return { s, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), ax: mix(a.ax, b.ax, t), ay: mix(a.ay, b.ay, t) };
}
function measure() {
  W = innerWidth; H = cv.clientHeight || innerHeight; small = W < 700; D = Math.min(devicePixelRatio || 1, small ? 2 : 1.5); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
  const st = $$('[data-stop]'); cams = st.map(e => STOP[e.dataset.stop]());
  marks = st.map((e, i) => { const r = e.getBoundingClientRect(), k = $('.khung', e)?.getBoundingClientRect(); if (!i) return 0; if (e.matches('.last')) return r.top + scrollY + innerHeight * .1; if (small) return e.offsetTop + e.offsetHeight / 2 - innerHeight + k.height / 2; return k.top + k.height / 2 + scrollY - innerHeight * .5; });
  last = $('.stop.last'); oTiLe = []; $$('[data-stop] dl').forEach(d => { oTiLe[st.indexOf(d.closest('[data-stop]'))] = $$('dd', d)[1]; }); ghiTiLe();
}
/* Khung đang đứng trên màn ghi đúng số của nhãn ở góc, kể cả khi khách dừng cuộn giữa hai cảnh. Khung khác ghi tỉ lệ của bản vẽ mình. */
const ghiTiLe = (dang, so) => oTiLe.forEach((o, i) => { const t = i === dang ? so : ratio(cams[i].s); if (o.textContent !== t) o.textContent = t; });
const ratio = s => { const n = PX / s; return n < 9.5 ? '1:' + (Math.abs(n - Math.round(n)) < .04 ? Math.round(n) : n.toFixed(1).replace('.', ',')) : '1:' + (n < 100 ? Math.round(n) : n < 1000 ? Math.round(n / 5) * 5 : Math.round(n / 20) * 20); };
function where(y) { let i = 0; while (i < marks.length - 2 && y > marks[i + 1]) i++; const pad = Math.min(innerHeight * .2, (marks[i + 1] - marks[i]) * .24), a = marks[i] + (i ? pad : 0), b = marks[i + 1] - pad; return i + sm((y - a) / (b - a)); }
let ys = scrollY, born = 0, t1 = 0, dirty = true, prevKey = '';
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - t1) / 1000 || .016); t1 = t; if (!born) born = t;
  const rise = still ? 1 : clamp((t - born - 150) / 2300), target = scrollY; ys = still || Math.abs(target - ys) < .3 ? target : ys + (target - ys) * (1 - Math.exp(-dt * 11));
  const solid = $('.solid').getBoundingClientRect().top; box.classList.toggle('off', solid < innerHeight * .92); if (!small) { const v = cards.find(k => { const r = k.getBoundingClientRect(); return r.top < innerHeight + 60 && r.bottom > innerHeight - 170; }); if (v) box.classList.toggle('trai', !!v.closest('.right')); } box.classList.toggle('head', small && ys < H * .72); if (small) for (const k of cards) { const r = k.getBoundingClientRect(); if (r.bottom > -40 && r.top < H + 40) k.style.opacity = clamp(1 - (H - 18 - r.bottom) / 26).toFixed(2); } const key = ys.toFixed(1) + rise; if (!dirty && key === prevKey) return; prevKey = key; dirty = false; if (solid < -20) return;
  const u = where(ys), i = Math.min(cams.length - 2, Math.floor(u)), m = between(cams[i], cams[i + 1], u - i);
  const door = u < 3.2 ? Math.PI / 2 : u < 4 ? mix(Math.PI / 2, .5, sm((u - 3.2) / .8)) : mix(.5, 0, sm((u - 4.08) / .4));
  const lr = last.getBoundingClientRect(), wave = clamp((innerHeight * .12 - lr.top - (scrollY - ys) * -1) / (lr.height - innerHeight * 1.15));
  render(cx, W, H, D, m, { lui: sm((u - 1.4) / .6), cut: u < 5 ? sm((u - 2.35) / .5) : 1 - sm((u - 5.3) / .3), door, wave: u > 5.6 ? wave : 0, rise, lot: clamp((rise - .8) * 5) * clamp(1 - u * 2.5), sun: mix(.95, 1.15, clamp(u / 2)) });
  tl.textContent = ratio(m.s); ghiTiLe(Math.round(u), tl.textContent); const g = [500, 200, 100, 50, 20, 10, 5, 2, 1, .5, .2, .1, .05, .02].find(v => v * m.s <= (small ? 76 : 150)); barM.style.width = g * m.s + 'px'; met.textContent = g >= 1 ? g + ' m' : Math.round(g * 1000) + ' mm';
}

/* ================= Tờ hồ sơ, tính đất, phiếu gửi ================= */
const SHEETS = { nha: [21.6, 2.5, 10, { lui: 1, cut: 1, door: 1.57 }], cua: [2.1, 3.62, 16.82, { lui: 1, cut: 1, door: .62 }] };
const drawSheets = () => $$('[data-sheet]').forEach(e => { const [hh, x, y, P] = SHEETS[e.dataset.sheet], w = e.clientWidth, h = e.clientHeight, d = Math.min(2, devicePixelRatio || 1); e.width = w * d; e.height = h * d; render(e.getContext('2d'), w, h, d, { s: h / hh, x, y, ax: .5, ay: .5 }, { ...P, sun: 1, notes: e.dataset.sheet === 'nha' ? undefined : 0 }); }), drawAll = () => { drawSheets(); drawCut(); drawLot(); };
const form = $('#form'), num = v => parseFloat(String(v).replace(',', '.')), vn = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const CAN_LO = 'Nhập ngang từ 2 m, dài từ 6 m, mỗi chiều không quá 200 m.', oSai = () => { const trong = (f, it) => num(f.value) >= it && num(f.value) <= 200; return !trong(form.ngang, 2) ? form.ngang : !trong(form.dai, 6) ? form.dai : null; };
function calc(first) { const a = num(form.ngang.value), b = num(form.dai.value), o = $('#tinh'); if (oSai()) { o.textContent = CAN_LO; return; } const tr = b < 12 ? 1.5 : 3, sau = b < 12 ? 1 : 2; o.innerHTML = `Chừa trước ${vn(tr)} m và sau ${vn(sau)} m, bạn có <b>${vn(a * (tr + sau))} m² sân</b> và còn ${vn(a * (b - tr - sau))} m² để đặt nhà. Mức lùi bắt buộc còn tùy quy hoạch của phường.`; if (first !== true) lotTo(a, b); }

/* ---------- Lô đất vẽ theo đúng số khách nhập, nhà lùi ra khi đổi số ---------- */
const loCv = $('#lo-dat'); let lo = { a: 5, b: 20, k: 0 }, loRun = 0;
function drawLot() {
  const w = loCv.clientWidth, h = loCv.clientHeight, d = Math.min(2, devicePixelRatio || 1), c = loCv.getContext('2d'); if (!w) return; if (loCv.width !== Math.round(w * d)) { loCv.width = w * d; loCv.height = h * d; } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const { a, b, k } = lo, tr = (b < 12 ? 1.5 : 3) * k, sau = (b < 12 ? 1 : 2) * k, s = Math.min((w - 130) / a, (h - 120) / b), x = (w - a * s) / 2 - 10, y = 34, X = v => x + v * s, Y = v => y + v * s, H3 = Math.min(3.6, b * .2);
  c.fillStyle = C.ground; c.fillRect(0, 0, w, h); c.fillStyle = '#a9b2af'; c.fillRect(0, Y(b) + 6, w, h); c.fillStyle = C.roof[1]; c.strokeStyle = 'rgba(19,23,21,.3)'; c.lineWidth = 1; for (const [u, v] of [[-10, X(0) - 3], [X(a) + 3, w + 10]]) { c.fillRect(u, Y(b * .02), v - u, b * s * .97); c.strokeRect(u, Y(b * .02), v - u, b * s * .97); }
  c.fillStyle = C.green; c.fillRect(X(0), Y(0), a * s, b * s);
  const p = [[X(0), Y(sau)], [X(a), Y(sau)], [X(a), Y(b - tr)], [X(0), Y(b - tr)]]; c.save(); c.beginPath(); c.rect(X(0), 0, w, h); c.clip(); c.beginPath(); hull(c, p, SUN[0] * H3 * s, SUN[1] * H3 * s); c.fillStyle = C.shade; c.fill(); c.restore(); c.beginPath(); poly(c, p); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke(); c.lineWidth = 1; c.strokeStyle = 'rgba(19,23,21,.35)'; c.strokeRect(X(0) + 5, Y(sau) + 5, a * s - 10, (b - tr - sau) * s - 10);
  const nt = Math.max(1, Math.min(9, Math.round(a / 3.4))); for (let i = 0; i < nt; i++) for (const [yy, m] of [[b - tr / 2, tr], [sau / 2, sau]]) { const r = Math.min(m * .42, a / nt * .42) * s, cx2 = X((i + .5) * a / nt), cy2 = Y(yy); if (r < 1) continue; c.beginPath(); c.arc(cx2 + r * .4, cy2 - r * .3, r, 0, 7); c.fillStyle = C.shade; c.fill(); c.fillStyle = C.leaf; c.beginPath(); for (let j = 0; j < 8; j++) { const t = j * .785; c.moveTo(cx2 + Math.cos(t) * r * .55 + r * .45, cy2 + Math.sin(t) * r * .55); c.arc(cx2 + Math.cos(t) * r * .55, cy2 + Math.sin(t) * r * .55, r * .45, 0, 7); } c.fill(); c.fillStyle = C.leaf2; c.beginPath(); c.arc(cx2 - r * .2, cy2 + r * .2, r * .42, 0, 7); c.fill(); }
  c.strokeStyle = C.ink; c.lineWidth = 2; c.setLineDash([9, 4, 2, 4]); c.strokeRect(X(0), Y(0), a * s, b * s); c.setLineDash([]);
  const dm = (x1, y1, x2, y2, t) => { const v = x1 === x2; c.strokeStyle = C.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); for (const [u, q] of [[x1, y1], [x2, y2]]) { c.moveTo(u - 5, q + 5); c.lineTo(u + 5, q - 5); } c.stroke(); c.font = '600 17px Familjen,sans-serif'; const m = c.measureText(t).width + 12, mx = (x1 + x2) / 2 + (v && Math.abs(y2 - y1) < 40 ? m / 2 + 8 : 0), my = (y1 + y2) / 2; c.fillStyle = '#fff'; c.fillRect(mx - m / 2, my - 13, m, 26); c.fillStyle = C.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, mx, my + 1); };
  dm(X(0), Y(b) + 34, X(a), Y(b) + 34, vn(a) + ' m'); if (k > .5) { dm(X(a) + 22, Y(b - tr), X(a) + 22, Y(b), vn(b < 12 ? 1.5 : 3) + ' m'); dm(X(a) + 22, Y(0), X(a) + 22, Y(sau), vn(b < 12 ? 1 : 2) + ' m'); }
  if (a * s > 70) { c.fillStyle = C.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 19px Familjen,sans-serif'; c.fillText(vn(a * (b - (b < 12 ? 2.5 : 5))) + ' m²', X(a / 2), Y((sau + b - tr) / 2) - 11); c.font = '500 16px Familjen,sans-serif'; c.fillText('đặt nhà', X(a / 2), Y((sau + b - tr) / 2) + 11); }
}
function lotTo(a, b) { const f = { ...lo }, id = ++loRun; if (still) { lo = { a, b, k: 1 }; return drawLot(); } const t0 = performance.now(); (function st(t) { if (id !== loRun) return; const e = sm((t - t0) / 700); lo = { a: mix(f.a, a, e), b: mix(f.b, b, e), k: mix(f.k, 1, e) }; if (e === 1) lo = { a, b, k: 1 }; drawLot(); if (e < 1) requestAnimationFrame(st); })(t0); }

/* ---------- Mặt cắt dọc: bắn tia nắng theo giờ, gặp tường hay sàn thì dừng ---------- */
const catCv = $('#mat-cat'), gio = $('#gio');
// trục x: sau nhà (0) tới mép hẻm (20), hẻm 20-24.5, nhà đối diện từ 24.5. Đặc: [x, y, rộng, cao], y tính từ nền lên
const SOLID = [[-9, 0, 8.9, 9.9], [2, 9.7, 6.6, .3], [11.6, 9.7, 5.4, .3], [2, 6.4, 6.6, .25], [11.6, 6.4, 5.4, .25], [2, 3.1, 6.6, .25], [11.6, 3.1, 5.4, .25], [16.85, 9.95, .15, .9], [2, 9.95, .15, .9], [2, 0, .15, .9], [2, 3.35, .15, .9], [2, 6.65, .15, .9], [16.85, 3.35, .15, .45], [16.85, 6.65, .15, .45], [16.85, 2.6, .15, .5], [16.85, 5.95, .15, .45], [16.85, 9.25, .15, .45], [24.5, 0, 9, 6.6], [6.2, 0, .12, 3.1], [-20, -9, 60, 9]];
function drawCut() {
  const w = catCv.clientWidth, h = catCv.clientHeight, d = Math.min(2, devicePixelRatio || 1), c = catCv.getContext('2d'); if (!w) return; if (catCv.width !== Math.round(w * d)) { catCv.width = w * d; catCv.height = h * d; } c.setTransform(d, 0, 0, d, 0, 0);
  const small = w < 600, x0 = small ? -1.2 : -5, x1 = small ? 25.4 : 31, s = w / (x1 - x0), g = h - (small ? 26 : 54), X = v => (v - x0) * s, Y = v => g - v * s, R = (r, col) => { c.fillStyle = col; c.fillRect(X(r[0]), Y(r[1] + r[3]), r[2] * s, r[3] * s); };
  const t = +gio.value, up = Math.sin((t - 6) / 12 * Math.PI), el = Math.PI / 2 - (1 - up) * 1.34, side = t <= 12 ? 1 : -1, dx = -Math.cos(el) * side, dy = -Math.sin(el);   // sáng nắng từ phía hẻm, chiều nắng từ phía sau
  c.fillStyle = '#dfe5e3'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(X(2), Y(9.9), 6.6 * s, 9.9 * s); c.fillRect(X(11.6), Y(9.9), 5.4 * s, 9.9 * s); { const gr = c.createLinearGradient(0, Y(12), 0, Y(5)); gr.addColorStop(0, 'rgba(196,232,206,0)'); gr.addColorStop(1, 'rgba(196,232,206,1)'); c.fillStyle = gr; } for (const [a, b] of [[0, 2], [8.6, 11.6], [17, 20]]) c.fillRect(X(a), Y(12), (b - a) * s, 12 * s);
  const hit = [0, 0, 0], N = small ? 260 : 520; c.save(); c.lineCap = 'butt'; const top = 14, reach = top / Math.tan(el), a0 = x0 - (side > 0 ? 1 : reach + 1), span = x1 - x0 + reach + 2, wid = span / N * Math.sin(el) * s * 1.35; c.lineWidth = Math.max(1, wid); { const gr = c.createLinearGradient(0, Y(14), 0, Y(4)); gr.addColorStop(0, 'rgba(255,196,50,0)'); gr.addColorStop(1, 'rgba(255,190,30,.5)'); c.strokeStyle = gr; } c.beginPath(); const spots = [];
  for (let i = 0; i < N; i++) { const sx = a0 + span * (i + .5) / N; let best = 1e9; for (const q of SOLID) { let n = -1e9, f = 1e9; const tx1 = (q[0] - sx) / dx, tx2 = (q[0] + q[2] - sx) / dx, ty1 = (q[1] - top) / dy, ty2 = (q[1] + q[3] - top) / dy; n = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2)); f = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2)); if (n <= f && f > 0 && n < best) best = Math.max(0, n); } const ex = sx + dx * best, ey = top + dy * best; if (best <= 0) continue; c.moveTo(X(sx), Y(top)); c.lineTo(X(ex), Y(ey)); if (ey < 9.6 && ex > 2.2 && ex < 16.8) { spots.push([ex, ey]); hit[ex > 11.6 ? 0 : ex > 8.6 ? 1 : 2]++; } } c.stroke(); c.restore();
  c.fillStyle = '#ffb300'; for (const [a, b] of spots) c.fillRect(X(a) - 1.5, Y(b) - 3, Math.max(3, wid * 1.3), 5);
  SOLID.forEach((r, i) => R(r, i === 0 || i === 17 ? '#c3cbc8' : i === 19 ? '#8b9693' : C.ink)); c.strokeStyle = 'rgba(80,140,150,.9)'; c.lineWidth = 2; c.beginPath(); for (const x of [8.6, 11.6]) for (const y of [0, 3.35, 6.65]) { c.moveTo(X(x), Y(y)); c.lineTo(X(x), Y(y + 3)); } for (const y of [0, 3.8, 7.1]) { c.moveTo(X(16.92), Y(y)); c.lineTo(X(16.92), Y(y + 2.4)); } for (const y of [.9, 4.25, 7.55]) { c.moveTo(X(2.07), Y(y)); c.lineTo(X(2.07), Y(y + 2)); } c.stroke();
  const tr = (x, r, hh) => { c.fillStyle = '#5b4a33'; c.fillRect(X(x) - 2, Y(hh), 4, hh * s); c.fillStyle = C.leaf; c.beginPath(); for (let j = 0; j < 8; j++) { const q = j * .785; c.moveTo(X(x + Math.cos(q) * r * .6) + r * .5 * s, Y(hh + r * .5 + Math.sin(q) * r * .6)); c.arc(X(x + Math.cos(q) * r * .6), Y(hh + r * .5 + Math.sin(q) * r * .6), r * .5 * s, 0, 7); } c.fill(); c.fillStyle = C.leaf2; c.beginPath(); c.arc(X(x - r * .2), Y(hh + r * .7), r * .45 * s, 0, 7); c.fill(); }; tr(18.7, 1.15, 2.5); tr(9.5, .8, 2); tr(.95, .65, 1.6);
  const man = (x, y) => { c.fillStyle = C.ink; c.beginPath(); c.arc(X(x), Y(y + 1.56), .13 * s, 0, 7); c.fill(); c.beginPath(); c.roundRect(X(x - .17), Y(y + 1.4), .34 * s, .75 * s, .1 * s); c.fill(); c.fillRect(X(x - .14), Y(y + .7), .11 * s, .7 * s); c.fillRect(X(x + .03), Y(y + .7), .11 * s, .7 * s); }; man(14.4, 0); man(5, 3.35); man(12.8, 6.65); man(21.7, 0);
  c.strokeStyle = C.ink; c.lineWidth = 1.6; c.strokeRect(X(12.6), Y(.75), 1.0 * s, .75 * s); c.strokeRect(X(13), Y(4), 2.2 * s, .5 * s); c.strokeRect(X(3), Y(7.3), 2.2 * s, .5 * s); c.beginPath(); c.moveTo(X(3.2), Y(.75)); c.lineTo(X(5), Y(.75)); c.moveTo(X(3.4), Y(.75)); c.lineTo(X(3.4), Y(0)); c.moveTo(X(4.8), Y(.75)); c.lineTo(X(4.8), Y(0)); c.stroke();
  const px2 = w * (.5 + .44 * Math.cos(el) * side), py = small ? 22 + (1 - Math.sin(el)) * (side > 0 ? 90 : 44) : 36 + (1 - Math.sin(el)) * (side > 0 ? 210 : 90);   // mặt trời đi theo cung, cùng góc với tia nắng
  c.fillStyle = '#ffc62e'; c.beginPath(); c.arc(px2, py, small ? 14 : 24, 0, 7); c.fill();
  c.fillStyle = C.ink; c.font = `500 ${small ? 13 : 16}px Familjen,sans-serif`; c.textAlign = 'center'; for (const [a, b] of small ? [['Giếng trời', 10.1], ['Hẻm', 22.2]] : [['Sân sau', 1], ['Bếp', 4.2], ['Giếng trời', 10.1], ['Phòng khách', 14.2], ['Sân trước', 18.5], ['Hẻm', 22.2]]) c.fillText(a, X(b), g + (small ? 18 : 32));
  const hh = Math.floor(t), mm = Math.round((t - hh) * 60); $('#gio-so').textContent = `${hh}:${String(mm).padStart(2, '0')}`; gio.setAttribute('aria-valuetext', `${hh} giờ ${mm || ''}`); const names = ['phòng phía trước', 'chân giếng trời', 'phòng phía sau'].filter((_, i) => hit[i] > N * .008); $('#nang-noi').textContent = names.length ? `Nắng đang vào ${names.join(', ').replace(/, ([^,]*)$/, ' và $1')}.` : 'Giờ này nắng thấp, trong nhà chỉ còn ánh sáng trời.';
}
let gioTouched = false; gio.addEventListener('input', () => { gioTouched = true; drawCut(); });
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (still) return; const t0 = performance.now(); (function st(t) { if (gioTouched) return; const k = clamp((t - t0) / 4200); gio.value = k < 1 ? 7.5 + 3.75 * sm(k) : 11.25; drawCut(); if (k < 1) requestAnimationFrame(st); })(t0); }, { threshold: .55 }).observe(catCv);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); calc(); } }, { threshold: .35 }).observe(loCv);
form.addEventListener('input', e => { if (!e.target.closest('.dims')) return; $('#xong').textContent = ''; for (const f of [form.ngang, form.dai]) if (f.getAttribute('aria-invalid') === 'true') { f.removeAttribute('aria-invalid'); $('#loi').textContent = ''; } calc(); }); calc(true);
form.addEventListener('submit', e => {
  e.preventDefault(); const lo = oSai(); if (lo) { $('#loi').textContent = `Chưa gửi được. Bạn xem lại ô ${lo === form.ngang ? 'Ngang' : 'Dài'}.`; $('#xong').textContent = ''; lo.setAttribute('aria-invalid', true); return lo.focus(); }
  const s = form.sdt, ok = /^\d{9,12}$/.test(s.value.replace(/[\s.+-]/g, '')); $('#loi').textContent = ok ? '' : 'Số điện thoại cần 9 đến 12 chữ số.'; s.setAttribute('aria-invalid', !ok); if (!ok) { $('#xong').textContent = ''; return s.focus(); } const m = f => num(f.value).toLocaleString('vi-VN'); $('#xong').textContent = `Đã ghi lô ${m(form.ngang)} × ${m(form.dai)} m. Đây là trang mẫu nên chưa gửi đi đâu.`;
});

await Promise.race([document.fonts.load('500 16px Familjen'), new Promise(r => setTimeout(r, 1500))]);
measure(); requestAnimationFrame(frame);
const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); drawAll(); } }, { rootMargin: '600px' }); io.observe($('.sheets'));
let rw = 0; addEventListener('resize', () => { if (small && innerWidth === W) return; clearTimeout(rw); rw = setTimeout(() => { measure(); dirty = true; if (catCv.width !== 300) drawAll(); }, 80); }); document.fonts.ready.then(() => { measure(); dirty = true; });

/* ---------- Ảnh ngoài đời: mở từ một dải bằng khoảng lùi (3 trên 20 mét) ra hết khổ ---------- */
if (!still) { const mo = $$('[data-mo]'), tinh = () => { for (const f of mo) { const r = f.getBoundingClientRect(); if (r.top < innerHeight * 1.2 && r.bottom > -200) f.style.setProperty('--m', sm(clamp((innerHeight * .96 - r.top) / (innerHeight * .55))).toFixed(4)); } }; addEventListener('scroll', tinh, { passive: true }); addEventListener('resize', tinh); mo.forEach(f => f.style.setProperty('--m', 0)); tinh(); }
