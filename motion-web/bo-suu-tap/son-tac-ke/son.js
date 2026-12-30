/* Đoạn GLSL dùng chung và khung chạy cho mọi cảnh. Màu da luôn tính từ chính tấm ảnh: giữ vảy, giữ khối, chỉ thay màu. */
import { ConRoi, tai } from './con-roi.js?v=dich-ngam-1';
export const tinhLang = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const CHUNG = `#version 300 es
precision highp float; in vec2 u; in float l; out vec4 c;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
const vec3 S = vec3(.299, .587, .114);
vec3 son(vec3 m, float vay, float hinh, float dom){ float s = (.48 + .66 * hinh) * mix(1., vay, .78) * (1. - .2 * dom); return m * s + pow(max(vay - 1., 0.), 1.5) * .16 * hinh; }
float vayCua(sampler2D a, vec2 u, vec3 t){ vec4 mo = textureLod(a, u, log2(float(textureSize(a, 0).x) / 1280.) + 4.2); return clamp(dot(t, S) / max(dot(mo.rgb, S) / max(mo.a, .1), .07), .3, 1.9); }
`;

/* Bức tường sơn lăn: vân cọ, hạt sần, chỗ sáng chỗ tối. */
export const TUONG = `
vec3 matTuong(vec3 m, vec2 v){ return m * (1. + (n(v * .8) - .5) * .02 + (n(v * vec2(.05, .012)) - .5) * .035); }`;

const ds = new Set(); let dangChay = false, truoc = 0;
function nhip(g) {
  const dt = Math.min(.034, (g - truoc) / 1000 || .016); truoc = g; let con = 0;
  if (!document.hidden) for (const c of ds) if (c.thay && c.xong) { c.t += dt; c.khung(dt); con++; }
  if (con && !tinhLang) requestAnimationFrame(nhip); else dangChay = false;
}
const danhThuc = () => { if (!dangChay) { dangChay = true; truoc = performance.now(); requestAnimationFrame(nhip); } };
document.addEventListener('visibilitychange', danhThuc);

/* Một cảnh: tấm ảnh trong thẻ <img> được trải lên lưới, khung vẽ nằm đè đúng chỗ tấm ảnh.
   Trình duyệt không có WebGL2 thì tấm ảnh gốc vẫn còn nguyên đó.
   lop: ảnh đã tách lớp dùng cho lưới, khi con vật cần khớp rời; thẻ <img> vẫn là ảnh liền.
   lop: ảnh đã tách lớp dùng cho lưới, khi con vật cần khớp rời; thẻ <img> vẫn là ảnh liền.
   lop: ảnh đã tách lớp dùng cho lưới, khi con vật cần khớp rời; thẻ <img> vẫn là ảnh liền.
   lop: ảnh đã tách lớp dùng cho lưới, khi con vật cần khớp rời; thẻ <img> vẫn là ảnh liền.
   lop: ảnh đã tách lớp dùng cho lưới, khi con vật cần khớp rời; thẻ <img> vẫn là ảnh liền.
   lop: ảnh đã tách lớp dùng cho lưới, khi con vật cần khớp rời; thẻ <img> vẫn là ảnh liền.
   le: phần khung vẽ nới ra quanh ảnh, tính theo bề rộng ảnh, để con vật cử động không bị cắt.
   Chỉ cảnh ở gần màn hình mới giữ khung vẽ. Đi xa thì nhả, quay lại thì dựng lại; màu, số lớp, số mét nằm ở từng cảnh nên còn nguyên. */
export class Canh {
  constructor(khungEl, { rong, cao, cot = 90, hang = 60, mau, da, lop, nguoc, le = 0, dat, vung, chuan, khung, uon, nha }) {
    const anh = khungEl.querySelector('img'), muc = khungEl.closest('section') || khungEl; anh.decoding = 'sync'; this.nho = anh.src;
    /* Ảnh tĩnh nằm chờ dùng bản nhỏ, bản lớn chỉ nạp lúc dựng cảnh. Máy không vẽ được thì trả ảnh tĩnh về cỡ đầy đủ. */
    this.ban = [...(anh.dataset.ban || '').matchAll(/(\S+)\s+(\d+)w/g)].map(m => [m[1], +m[2]]).sort((a, b) => a[1] - b[1]); this.lop = lop; this.lop = lop; this.lop = lop; this.lop = lop; this.lop = lop; this.lop = lop;
    Object.assign(this, { el: khungEl, anh, rong, cao, le, da, tuDat: dat, vung, chuan, khungRieng: khung, uon, nhaRieng: nha, luoi: { rong, cao, cot, hang, nguoc, ...(mau ? { mau } : {}) }, t: 0, thay: false, gan: false, xong: false, luot: 0, mat: 0 });
    new IntersectionObserver(x => { this.gan = x.at(-1).isIntersecting; clearTimeout(this.hen); if (this.gan) { this.mat = 0; this.mo(); } else this.hen = setTimeout(() => this.nha(), 300); }, { rootMargin: '30% 0px' }).observe(muc);
    /* Canh theo cả cảnh: con vật đi khỏi màn hình thì vẫn phải chạy tiếp để còn quay lại. */
    new IntersectionObserver(x => { this.thay = x.at(-1).isIntersecting; if (this.thay) danhThuc(); }).observe(muc);
    new ResizeObserver(() => { this.kho(); if (!this.xong) return; if (this.canRong() > this.rongAnh * 1.15) { this.nha(); this.mo(); } else this.veLai(); }).observe(khungEl); ds.add(this);
  }
  /* Bề rộng ảnh vừa đủ nét cho khung vẽ đang có, không quá cỡ tệp gốc. */
  canRong() { return Math.ceil(this.rong * this.dat[2] * this.q * 1.6); }
  async mo() {
    if (this.dang || this.xong) return; const luot = ++this.luot, { anh, el } = this; this.dang = true; el.dataset.dangDung = ''; let a, cv;
    try {
      anh.loading = 'eager'; this.kho(); const can = this.canRong(), ban = this.lop || this.ban, chon = ban.find(b => b[1] >= can * .8) || ban.at(-1), goc = await tai(!chon || chon == this.ban[0] ? this.nho : chon[0]);
      if (luot != this.luot) return; const w = Math.min(goc.naturalWidth, can), h = Math.round(w * goc.naturalHeight / goc.naturalWidth), [x, b] = await Promise.all([createImageBitmap(await (await fetch(goc.src)).blob(), { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }), this.da && tai(this.da)]); a = x;
      if (luot != this.luot) return; cv = document.createElement('canvas'); cv.className = 've'; cv.setAttribute('aria-hidden', 'true'); cv.addEventListener('webglcontextlost', () => this.matKhung(cv));
      this.roi = new ConRoi(cv, this.luoi); this.cv = cv; await this.roi.san(); if (luot != this.luot) return; this.rongAnh = w < can ? 1e9 : w; this.roi.nap('a', a); if (b) this.roi.nap('b', b, 1, true); anh.after(cv);
      this.banDo = b; await this.chuan?.(this, a); if (luot != this.luot) return; this.kho(); this.xong = true; this.t += .001; this.khung(.016); if (!this.xong) return; el.classList.add('song'); danhThuc();
    } catch (e) { console.warn('Cảnh không chạy được, giữ ảnh gốc:', e?.message || e); if (luot == this.luot) { this.nha(); this.traAnh(); } }
    finally { a?.close(); if (luot == this.luot) { this.dang = false; delete el.dataset.dangDung; } }
  }
  traAnh() { const { anh } = this; if (this.ban.length && !anh.srcset) { anh.sizes = anh.dataset.co; anh.srcset = anh.dataset.ban; } }
  nha() { this.luot++; this.dang = this.xong = false; delete this.el.dataset.dangDung; this.el.classList.remove('song'); this.nhaRieng?.(this); const { roi, cv } = this; this.roi = this.cv = null; cv?.remove(); roi?.huy(); }
  /* Máy lấy lại bộ nhớ đồ họa: hiện ảnh tĩnh, còn đứng ở cảnh đó thì thử dựng lại vài lần. */
  matKhung(cv) { if (cv != this.cv && cv != this.phu) return; this.nha(); this.traAnh(); if (this.mat++ < 3) setTimeout(() => { if (this.gan) this.mo(); }, 1200 * this.mat); }
  kho() {
    const w = this.el.clientWidth, h = this.el.clientHeight, m = Math.round(w * this.le); if (!w || !h) return; const d = this.tuDat?.(w, h) || [0, 0, w / this.rong], [vx, vy, W, H] = this.vung?.(w, h, d) || [-m, -m, w + 2 * m, h + 2 * m];
    this.q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(11e6 / (W * H))); Object.assign(this, { W, H, vx, vy, dat: [d[0] - vx, d[1] - vy, d[2]] });
    if (this.tuDat) Object.assign(this.anh.style, { inset: 'auto', left: d[0] + 'px', top: d[1] + 'px', width: this.rong * d[2] + 'px', height: this.cao * d[2] + 'px', objectFit: 'fill', maxWidth: 'none' });
    if (this.cv) { Object.assign(this.cv.style, { left: vx + 'px', top: vy + 'px', width: W + 'px', height: H + 'px' }); this.roi.kho(W, H, this.q); }
  }
  khung(dt) { this.khungRieng?.(this, dt); }
  ve(them) { this.roi.ve(this.uon || ((x, y, r) => { r[0] = x; r[1] = y; }), this.dat, them); }
  /* Đang giảm chuyển động thì không có vòng lặp, mỗi lần bấm vẽ lại một khung ở tư thế cuối. */
  veLai() { if (!this.xong) return; if (tinhLang || !this.thay) this.khung(0); else danhThuc(); }
}
