/* Hạt rơi: hạt cắt từ chính tấm ảnh trông khay, bay lên có sức nặng, rớt xuống nảy, lăn rồi nằm yên, bóng đi theo.
   Đơn vị là điểm trên khung ảnh rộng 1280. z là chỗ chạm sàn nhìn trên ảnh, h là độ cao, nên điểm vẽ là (x, z - h). */
import { tai, kep } from './con-roi.js?v=dich-ngam-1';
const O = 230, SO = 6, DAU_PHONG = 6, NANG = 3900, TOI_DA = 60, rd = (a, b) => a + Math.random() * (b - a);
let tam, kho_; const nap = () => kho_ ??= tai('hat-roi.webp').then(a => { const b = document.createElement('canvas'); b.width = a.width; b.height = a.height; const g = b.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = 16; g.shadowOffsetX = a.width; g.drawImage(a, -a.width, 0); tam = { a, b }; });
export class HatRoi {
  /* cao: chiều cao khung. co(z): hạt to nhỏ theo xa gần. giu(p): giữ hạt trong mặt sàn. thay(p): bóng có rơi trúng sàn không. bet: hạt nằm trên sàn thì nhìn dẹt đi chừng này. */
  constructor(hop, { cao, co, giu, thay, bet }) { Object.assign(this, { hop, cao, co, giu, thay, bet, ds: [], chay: false, cu: 0 }); this.c = document.createElement('canvas'); this.c.className = 'hot'; this.c.hidden = true; this.c.setAttribute('aria-hidden', 'true'); hop.append(this.c); this.g = this.c.getContext('2d'); nap(); addEventListener('resize', () => this.ds.length && this.ve()); }
  /* Bắn n hạt từ (x, y) tới vùng dich() trả về [x, z]. */
  async ban(n, [x, y], dich, { cao = [780, 1220], dau = false } = {}) {
    await nap(); this.c.hidden = false; for (let i = 0; i < n; i++) { const [tx, tz] = dich(), la = dau && !i && this.ds.filter(p => p.l == DAU_PHONG).length < 2, vh = rd(...cao) * (la ? .86 : 1), h = tz - y, T = (vh + Math.sqrt(vh * vh + 2 * NANG * h)) / NANG; this.ds.push({ l: la ? DAU_PHONG : Math.random() * SO | 0, x: x + rd(-22, 22), z: tz, h: h + rd(-6, 6), vx: (tx - x) / T, vz: rd(-20, 20), vh, r: rd(0, 6.28), w: rd(-13, 13) * (la ? .5 : 1), f: rd(0, 6.28), vf: rd(8, 19), mo: 1, tre: i * .012, nam: false }); }
    const du = this.ds.length - TOI_DA; for (let i = 0; i < du; i++) this.ds[i].tan = true; if (!this.chay) { this.chay = true; this.cu = performance.now(); requestAnimationFrame(t => this.khung(t)); }
  }
  khung(t) {
    const dt = Math.min(.034, Math.max(0, (t - this.cu) / 1000)); this.cu = t; let con = false;
    for (const p of this.ds) { if (p.tan) { p.mo -= dt * 2.5; con = true; } if (p.nam) continue; con = true; if ((p.tre -= dt) > 0) continue; for (let i = 0; i < 2; i++) this.buoc(p, dt / 2); }
    this.ds = this.ds.filter(p => p.mo > 0); this.ve(); if (con) requestAnimationFrame(a => this.khung(a)); else this.chay = false;
  }
  buoc(p, dt) {
    p.x += p.vx * dt; p.z += p.vz * dt; p.r += p.w * dt; if (p.h > 0 || p.vh > 0) { p.vh -= NANG * dt; p.h += p.vh * dt; p.f += p.vf * dt; if (p.h > 0) return; p.h = 0; if (p.vh < -190) { p.vh *= -rd(.22, .38); p.vx = p.vx * .55 + rd(-45, 45); p.vz += rd(-40, 40); p.w = p.w * .5 + rd(-7, 7); p.vf *= .6; } else p.vh = 0; this.giu(p); return; }
    const k = Math.exp(-dt * (p.l == DAU_PHONG ? 4 : 8)); p.vx *= k; p.vz *= k; p.w = p.l == DAU_PHONG ? p.vx / 38 : p.w * k; p.f += (Math.round(p.f / Math.PI) * Math.PI - p.f) * (1 - Math.exp(-dt * 26)); this.giu(p); if (Math.hypot(p.vx, p.vz) < 2 && Math.abs(p.w) < .06) { p.nam = true; p.f = 0; }
  }
  ve() {
    const { c, g, hop } = this, q = Math.min(devicePixelRatio, 2), w = Math.round(c.clientWidth * q), h = Math.round(c.clientHeight * q); if (c.width != w || c.height != h) { c.width = w; c.height = h; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); if (!tam) return; const s = w / 1280; g.imageSmoothingQuality = 'high'; const ds = [...this.ds].filter(p => p.tre <= 0).sort((a, b) => a.z - b.z);
    const dan = (anh, p, x, y, k, mo) => { const e = (p.l == DAU_PHONG ? 133 : 70) * this.co(p.z) * k, det = Math.max(.4, Math.abs(Math.cos(p.f))); g.globalAlpha = mo; g.setTransform(s, 0, 0, s, x * s, y * s); g.scale(1, 1 - (1 - this.bet) * Math.exp(-p.h / 26)); g.rotate(p.r); g.scale(1, p.l == DAU_PHONG ? 1 : det); g.drawImage(anh, p.l * O, 0, O, O, -e / 2, -e / 2, e, e); };
    for (const p of ds) { const m = this.thay(p); if (m > 0) dan(tam.b, p, p.x - 5 - p.h * .22, p.z + 5 + p.h * .04, 1 + p.h / 500, m * p.mo * kep(.62 - p.h / 420, .1, .62)); }
    for (const p of ds) dan(tam.a, p, p.x, p.z - p.h, 1, p.mo); g.globalAlpha = 1;
  }
}
