/* Đoạn GLSL dùng chung và khung chạy cho mọi cảnh. Màu da luôn tính từ chính tấm ảnh: giữ vảy, giữ khối, chỉ thay màu. */
import { ConRoi, tai } from './con-roi.js';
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
   le: phần khung vẽ nới ra quanh ảnh, tính theo bề rộng ảnh, để con vật cử động không bị cắt. */
export class Canh {
  constructor(khungEl, { rong, cao, cot = 90, hang = 60, mau, da, nguoc, le = 0, dat, chuan, khung, uon }) {
    const anh = khungEl.querySelector('img'), cv = document.createElement('canvas'); cv.className = 've'; cv.setAttribute('aria-hidden', 'true'); anh.after(cv);
    Object.assign(this, { el: khungEl, anh, cv, rong, cao, le, tuDat: dat, khungRieng: khung, uon, t: 0, thay: false, xong: false });
    const mo = async () => {
      anh.loading = 'eager'; if (!anh.complete || !anh.naturalWidth) await new Promise((ok, hong) => { anh.addEventListener('load', ok, { once: true }); anh.addEventListener('error', hong, { once: true }); });
      const b = da && await tai(da); this.roi = new ConRoi(cv, { rong, cao, cot, hang, nguoc, ...(mau ? { mau } : {}) }); this.roi.nap('a', anh); if (b) this.roi.nap('b', b, 1, true);
      this.banDo = b; this.kho(); chuan?.(this); this.xong = true; khungEl.classList.add('song'); this.t += .001; this.khung(.016); danhThuc();
    };
    new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); mo().catch(e => console.warn('Cảnh không chạy được, giữ ảnh gốc:', e?.message || e)); } }, { rootMargin: '900px 0px' }).observe(khungEl);
    /* Canh theo cả cảnh: con vật đi khỏi màn hình thì vẫn phải chạy tiếp để còn quay lại. */
    new IntersectionObserver(x => { this.thay = x[0].isIntersecting; if (this.thay) danhThuc(); }).observe(khungEl.closest('section') || khungEl);
    new ResizeObserver(() => { if (this.roi) { this.kho(); this.veLai(); } }).observe(khungEl); ds.add(this);
  }
  kho() {
    const w = this.el.clientWidth, h = this.el.clientHeight, m = Math.round(w * this.le); Object.assign(this.cv.style, { left: -m + 'px', top: -m + 'px', width: w + 2 * m + 'px', height: h + 2 * m + 'px' });
    const W = w + 2 * m, H = h + 2 * m; this.q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(11e6 / (W * H))); this.roi.kho(W, H, this.q); this.W = W; this.H = H; const d = this.tuDat?.(w, h) || [0, 0, w / this.rong]; this.dat = [d[0] + m, d[1] + m, d[2]];
  }
  khung(dt) { this.khungRieng?.(this, dt); }
  ve(them) { this.roi.ve(this.uon || ((x, y, r) => { r[0] = x; r[1] = y; }), this.dat, them); }
  /* Đang giảm chuyển động thì không có vòng lặp, mỗi lần bấm vẽ lại một khung ở tư thế cuối. */
  veLai() { if (this.xong && (tinhLang || !this.thay)) this.khung(0); else danhThuc(); }
}
