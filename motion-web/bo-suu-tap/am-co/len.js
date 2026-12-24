/* Đồ len vẽ bằng mã: lọn lông, mũi đan, sợi len, khăn, áo. Mỗi cảnh có một hộp But riêng, cảnh ở xa thì vứt cả hộp để trả bộ nhớ. */
import { MAU, SOI } from './tiem.js';
export const PI = Math.PI, kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = x => { x = kep(x); return x * x * (3 - 2 * x); }, tron = (a, b, f) => a + (b - a) * f;
export const pha = (m, s) => `rgb(${m.map(v => Math.round(kep(s > 1 ? v + (255 - v) * (s - 1) : v * s, 0, 255)))})`;
const to = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
/* Thân cừu nhìn ngang, dùng để cắt áo cho vừa */
export const THAN = (() => { const p = new Path2D(); p.moveTo(-132, -8); p.bezierCurveTo(-136, -58, -96, -84, -30, -82); p.bezierCurveTo(30, -88, 112, -86, 134, -30); p.bezierCurveTo(148, 18, 128, 70, 72, 78); p.bezierCurveTo(20, 86, -50, 88, -92, 72); p.bezierCurveTo(-122, 60, -132, 26, -132, -8); p.closePath(); return p; })();

export class But {
  constructor(c, D) { this.c = c; this.D = D; this.kho = new Map(); }
  nho(q, tao) { let a = this.kho.get(q); if (!a) { if (this.kho.size > 260) this.vut(); this.kho.set(q, a = tao()); } return a; }
  vut() { for (const a of this.kho.values()) a.width = a.height = 0; this.kho.clear(); }

  /* Lọn lông: một cục len xoăn có khối, vẽ sẵn theo màu và độ sáng */
  lon(mau, sang, kieu, u) {
    return this.nho(`l${mau}${sang}${kieu}${u}`, () => {
      const s = u * this.D, a = to(64 * s, 64 * s), g = a.getContext('2d'), M = MAU[mau][1], S = .5 + sang * .13; g.scale(s, s); g.translate(32, 32);
      const h = g.createRadialGradient(-7, -9, 2, 0, 0, 25); h.addColorStop(0, pha(M, S + .3)); h.addColorStop(.5, pha(M, S + .04)); h.addColorStop(1, pha(M, S - .26)); g.shadowColor = 'rgba(30,12,40,.42)'; g.shadowBlur = 5 * s; g.shadowOffsetY = 2.5 * s; g.fillStyle = h; g.beginPath(); for (let i = 0; i <= 40; i++) { const f = i / 40 * 2 * PI, r = 22 + 1.8 * Math.sin(f * 7 + kieu * 2); g.lineTo(Math.cos(f) * r, Math.sin(f) * r); } g.fill(); g.shadowColor = 'transparent'; g.rotate(kieu * 1.3);
      for (const [w, sg, d] of [[2.6, S - .3, 1.3], [1.5, S + .36, 0]]) { g.strokeStyle = pha(M, sg); g.lineWidth = w; g.lineCap = 'round'; g.globalAlpha = .72; g.beginPath(); for (let i = 0; i < 60; i++) { const f = i * .2, r = 19.5 - i * .3; g.lineTo(Math.cos(f) * r + d, Math.sin(f) * r + d); } g.stroke(); }
      return a;
    });
  }
  /* Một hàng mũi đan nhìn ngang: các chữ V nằm cạnh nhau. toi: tối bớt cho chỗ quay đi. */
  hang(mau, chan, soi, R, u, toi = 0) {
    return this.nho(`h${mau}${chan}${soi}${R}${u}${toi}`, () => {
      const D = this.D, he = SOI[soi][2], w = 9.2 * he * u, a = to(w * 1.75 * D, (R * 2 + 6) * D), g = a.getContext('2d'), M = MAU[mau][1], S = 1 - toi * .13; g.scale(D, D); g.translate(w * .8, 3); const n = Math.max(3, Math.round(R * 2 / (7.7 * he * u))), b = R * 2 / n;
      g.fillStyle = pha(M, .56 * S); g.fillRect(-w * .1, 1, w * 1.1, R * 2 - 2);
      for (let i = 0; i < n; i++) { const gan = i < 2 || i >= n - 2, y = b * (i + .5), sg = (1.06 - Math.pow(Math.abs(y / R - 1), 3) * .26 - (y / R - 1) * .13 - (gan && (i + chan) % 2 ? .16 : 0)) * S; for (const d of [-1, 1]) { g.save(); g.translate(w * .42, y + d * b * .245); g.rotate(d * -.5); const h = g.createLinearGradient(0, -b * .3, 0, b * .3); h.addColorStop(0, pha(M, sg + .17)); h.addColorStop(.5, pha(M, sg)); h.addColorStop(1, pha(M, sg - .24)); g.fillStyle = h; g.strokeStyle = pha(M, sg - .4); g.lineWidth = .55 * u; g.beginPath(); g.ellipse(0, 0, w * .72, b * .285, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = pha(M, sg + .28); g.globalAlpha = .5; g.lineWidth = .8 * u; g.beginPath(); g.moveTo(-w * .5, -b * .02); g.quadraticCurveTo(0, -b * .16, w * .5, -b * .02); g.stroke(); g.restore(); } }
      return a;
    });
  }
  /* Một mũi đan chữ V đứng, dùng cho chữ Ấm Cổ và áo */
  mui(mau, co, hc, sang = 1) {
    return this.nho(`m${mau}${co}${hc}${sang}`, () => { const D = this.D, a = to(co * 1.3 * D, hc * 1.9 * D), g = a.getContext('2d'), M = MAU[mau][1]; g.scale(D, D); g.translate(co * .65, hc * .8); for (const d of [-1, 1]) { g.save(); g.translate(d * co * .24, 0); g.rotate(d * -.52); const h = g.createLinearGradient(-co * .25, 0, co * .25, 0); h.addColorStop(0, pha(M, 1.18 * sang)); h.addColorStop(.55, pha(M, .96 * sang)); h.addColorStop(1, pha(M, .62 * sang)); g.fillStyle = h; g.strokeStyle = pha(M, .42); g.lineWidth = .6; g.beginPath(); g.ellipse(0, 0, co * .255, hc * .74, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } return a; });
  }

  /* Sợi len chạy theo một đường cho sẵn. day: sợi trôi bao xa rồi. */
  soiLen(duong, mau, w, day = 0, bong = 5) {
    const { c } = this, M = MAU[mau][1], di = (x, y) => { c.save(); c.translate(x, y); c.stroke(duong); c.restore(); }; c.save(); c.lineCap = c.lineJoin = 'round'; c.setLineDash([]); if (bong) { c.strokeStyle = 'rgba(28,14,66,.3)'; c.lineWidth = w; di(bong, bong); }
    c.strokeStyle = pha(M, .5); c.lineWidth = w * 1.28; di(0, 0); c.strokeStyle = pha(M, .97); c.lineWidth = w; di(0, 0); c.lineCap = 'butt'; c.strokeStyle = pha(M, .66); c.lineWidth = w * .7; c.setLineDash([w * .48, w * 1.06]); c.lineDashOffset = day; di(0, 0); c.setLineDash([w * .38, w * 1.16]); c.lineDashOffset = day + w * .77; c.strokeStyle = pha(M, 1.35); c.lineWidth = w * .4; di(-w * .14, -w * .14); c.restore();
  }

  /* Khăn theo một đường P(f), f từ 0 tới 1, dài L điểm ảnh. tua: [đầu 0, đầu 1] có tua hay không. ho: chỗ bị tuột mũi. */
  khan({ P, L, R, mau, soi, u, tua = [0, 1], t = 0, bay = 0, bong = [6, 15], lat = false, ho = null }) {
    const { c, D } = this, w = 9.2 * SOI[soi][2] * u, n = Math.max(2, Math.round(L / w)), goc = f => { const a = P(Math.max(0, f - .012)), b = P(Math.min(1, f + .012)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    if (bong) { c.save(); c.strokeStyle = 'rgba(28,14,66,.32)'; c.lineWidth = R * 2; c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) { const p = P(i / 40); c.lineTo(p[0] + bong[0] * u, p[1] + bong[1] * u); } c.stroke(); c.restore(); }
    /* lót màu sẫm dưới các hàng mũi, chỗ khăn uốn cong khỏi hở nền */
    c.save(); c.strokeStyle = pha(MAU[mau][1], .42); c.lineWidth = Math.max(1, R * 2 - 7 * u); c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(...P(i / 60)); c.stroke(); c.restore();
    for (const dau of [0, 1]) if (tua[dau]) this.tua(P(dau), goc(dau) + (dau ? 0 : PI), R, mau, u, t, bay);
    for (let i = n - 1; i >= 0; i--) { const f = (i + .5) / n, p = P(f), a = this.hang(mau, i % 2, soi, R, u); c.save(); c.translate(p[0], p[1]); c.rotate(goc(f)); if (lat) c.scale(1, -1); const bw = a.width / D, bh = a.height / D; c.drawImage(a, -bw * .5, -bh / 2, bw, bh); c.restore(); }
    if (ho && ho.mo > .01) this.thang({ P, goc, R, mau, soi, u, n, ho });
    return [P(1), goc(1)];
  }
  tua(e, g, R, mau, u, t, bay) {
    const { c } = this, M = MAU[mau][1], n = Math.max(5, Math.round(R / 3.8 / u)); c.save(); c.translate(e[0], e[1]); c.rotate(g); c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const y = -R + R * 2 * (i + .5) / n, d = (38 + i % 3 * 4) * u, l = Math.sin(t * 3 + i * .8) * 2.5 * u + kep(bay, -8, 8); for (const [m, z] of [[.5, 6.2], [.98, 4.6], [1.3, 1.4]]) { c.strokeStyle = pha(M, m); c.lineWidth = z * u; c.beginPath(); c.moveTo(-2, y); c.quadraticCurveTo(d * .5, y + l * .3 + 2, d, y + l + 3); c.stroke(); } } c.restore();
  }
  /* Mũi tuột: một cột mũi biến mất, còn lại mấy sợi ngang như cái thang. ho = { f, mo, y } */
  thang({ P, goc, R, mau, soi, u, n, ho }) {
    const { c } = this, w = 9.2 * SOI[soi][2] * u, M = MAU[mau][1], dai = 17 / SOI[soi][2], b = 7.7 * SOI[soi][2] * u * 1.9, giua = ho.f * n;
    for (let j = 0; j < dai * ho.mo; j++) { const f = kep((giua + j) / n, 0, .995), p = P(f), hep = Math.min(1, (dai * ho.mo - j) / 3) * Math.min(1, (j + 1) / 2); c.save(); c.translate(p[0], p[1]); c.rotate(goc(f)); c.translate(0, ho.y * R); c.fillStyle = 'rgba(30,8,30,.62)'; c.fillRect(-w * .55, -b * .5 * hep, w * 1.1, b * hep); c.lineCap = 'round'; for (const [m, z, d] of [[.45, 3.4, .8], [1, 2.2, 0]]) { c.strokeStyle = pha(M, m); c.lineWidth = z * u; c.beginPath(); c.moveTo(d, -b * .56 * hep); c.quadraticCurveTo(w * .22 + d, 0, d, b * .56 * hep); c.stroke(); } c.restore(); }
  }
  /* Hai que đan gác chéo, có hột vàng ở đầu */
  que(x, y, d, u, goc = [-1.92, -1.2]) {
    const { c, D } = this; for (const g0 of goc) { c.save(); c.translate(x, y); c.rotate(g0); const h = c.createLinearGradient(0, -5 * u, 0, 6 * u); h.addColorStop(0, '#ffe3a8'); h.addColorStop(.4, '#dd9a4a'); h.addColorStop(1, '#7c4218'); c.shadowColor = 'rgba(28,14,66,.4)'; c.shadowBlur = 5 * D; c.shadowOffsetY = 5 * u * D; c.fillStyle = h; const z = 5.5 * u; c.beginPath(); c.moveTo(-18 * u, 0); c.lineTo(0, -z); c.lineTo(d, -z); c.lineTo(d, z); c.lineTo(0, z); c.fill(); const q = c.createRadialGradient(d - 3 * u, -4 * u, 1, d, 0, 13 * u); q.addColorStop(0, '#fff0b8'); q.addColorStop(.4, '#ffc93c'); q.addColorStop(1, '#a86208'); c.fillStyle = q; c.beginPath(); c.arc(d, 0, 12 * u, 0, 7); c.fill(); c.restore(); }
  }
  /* Các vòng len đang nằm trên que. ngang: khăn thả xuống từ que nằm ngang. */
  vongQue(x, y, R, mau, u, ngang = false) { const { c } = this, M = MAU[mau][1], n = 7; for (let i = 0; i < n; i++) { const q = -R + R * 2 * (i + .5) / n; for (const [s, z] of [[.5, 7], [1.04, 4.6]]) { c.strokeStyle = pha(M, s); c.lineWidth = z * u; c.beginPath(); c.ellipse(x + (ngang ? q : 1), y + (ngang ? 0 : q), ngang ? R * .15 : 8 * u, ngang ? 9 * u : R * .15, 0, 0, 7); c.stroke(); } } }

  /* Cuộn len */
  cuon(x, y, r, mau) {
    const { c, D } = this, a = this.nho(`c${mau}`, () => { const a = to(240, 240), g = a.getContext('2d'); veCuon(g, 120, 116, MAU[mau][1]); return a; }); c.save(); c.shadowColor = 'rgba(28,14,66,.4)'; c.shadowBlur = 10 * D; c.shadowOffsetY = 6 * D; c.drawImage(a, x - r, y - r, r * 2, r * 2); c.restore();
  }

  /* Áo len cắt theo thân cừu. manh: năm khúc từ cổ tới lưng, khúc nào chưa có thì null. */
  ao(manh, u) {
    return this.nho(`a${manh.join()}${u}`, () => {
      const D = this.D, s = u * D, a = to(190 * s, 190 * s), g = a.getContext('2d'), co = 9.6, hc = 8.2; g.scale(s, s); g.translate(146, 95); g.save(); g.clip(THAN); g.beginPath(); g.rect(-146, -95, 184, 190); g.clip();
      for (let y = -92, j = 0; y < 92; y += hc, j++) for (let x = -140; x < 38; x += co) { const k = kep(Math.floor((x + 136) / 34.4), 0, 4), m = manh[k]; if (!m) continue; g.fillStyle = pha(MAU[m][1], .5); g.fillRect(x, y, co + .5, hc + .5); }
      for (let y = -92, j = 0; y < 92; y += hc, j++) for (let x = -140; x < 38; x += co) { const k = kep(Math.floor((x + 136) / 34.4), 0, 4), m = manh[k]; if (!m) continue; const ria = x > 26 || x < -128 ? .82 : 1, b = this.mui(m, +(co * u).toFixed(2), +(hc * u).toFixed(2), ria); g.drawImage(b, x - co * .15, y - hc * .3, co * 1.3, hc * 1.9); }
      /* đường may giữa hai miếng */
      for (let k = 1; k < 5; k++) if (manh[k] && manh[k - 1] && manh[k] != manh[k - 1]) { const x = -136 + k * 34.4 - 3; g.strokeStyle = '#fff3dc'; g.lineWidth = 2; g.lineCap = 'round'; for (let y = -84; y < 84; y += 11) { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y + 5); g.stroke(); } }
      const h = g.createRadialGradient(-56, -50, 20, -20, 10, 145); h.addColorStop(0, 'rgba(255,255,255,.2)'); h.addColorStop(.45, 'rgba(60,10,50,0)'); h.addColorStop(1, 'rgba(50,8,50,.55)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = h; g.fillRect(-146, -95, 200, 190); g.restore(); return a;
    });
  }
}
export function veCuon(g, giua, r, M) {
  g.save(); g.translate(giua, giua); g.scale(r / 58, r / 58); const h = g.createRadialGradient(-18, -22, 4, 0, 0, 60); h.addColorStop(0, pha(M, 1.2)); h.addColorStop(.6, pha(M, .9)); h.addColorStop(1, pha(M, .48)); g.fillStyle = h; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.clip();
  for (let j = 0; j < 3; j++) { g.save(); g.rotate(j * 1.15 - .5); for (let i = -6; i <= 6; i++) for (const [z, s, d] of [[5, .52, 1.5], [3, 1.16, 0]]) { g.strokeStyle = pha(M, s); g.lineWidth = z; g.globalAlpha = .75; g.beginPath(); g.ellipse(0, i * 9 + d, 56, 15 + Math.abs(i) * 2, 0, PI * (j == 2 ? .12 : 0), PI * (j == 2 ? .6 : .85)); g.stroke(); } g.restore(); } g.restore();
}
/* Đường gấp khúc bo tròn, đi theo chiều dài thật. Trả về P(f): f = 0 ở điểm đầu, f = 1 cách đó đúng L điểm ảnh. */
export function duong(d, L, bo = 3) {
  let p = d; for (let k = 0; k < bo; k++) { const m = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if (i) m.push([tron(a[0], b[0], .25), tron(a[1], b[1], .25)]); if (i < p.length - 2) m.push([tron(a[0], b[0], .75), tron(a[1], b[1], .75)]); } m.push(p.at(-1)); p = m; }
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || s[i - 1] + 1e-6);
  return f => { const q = Math.max(0, f * L); let i = 1; while (i < p.length - 1 && s[i] < q) i++; const g = (q - s[i - 1]) / (s[i] - s[i - 1]); return [tron(p[i - 1][0], p[i][0], g), tron(p[i - 1][1], p[i][1], g)]; };
}
