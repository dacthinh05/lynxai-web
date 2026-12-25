/* Khung chung của một cảnh: xin khung vẽ khi cảnh sắp tới, nhả ngay khi cảnh đi xa, chỉ chạy lúc đang nhìn thấy. */
import { But, kep } from './len.js';
export const $ = s => document.querySelector(s), tinh = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ds = new Set(), tro = { x: innerWidth * .6, y: innerHeight * .5 };
addEventListener('pointermove', e => { tro.x = e.clientX; tro.y = e.clientY; }, { passive: true });

export class Canh {
  /* viec: { dat(s), buoc(s, dt), ve(s), vao(s) }. buoc tính, ve vẽ, vao chạy một lần lúc cảnh vào tầm nhìn. */
  constructor(sel, viec) {
    Object.assign(this, { el: $(sel), viec, t: 0, thay: false, but: null, daVao: false, mo: [0, 0] }); this.cv = document.createElement('canvas'); this.cv.className = 've'; this.cv.setAttribute('aria-hidden', 'true'); this.cv.width = this.cv.height = 0; this.el.append(this.cv); this.loi = this.el.querySelector('.noi'); ds.add(this);
    new IntersectionObserver(x => { if (x.at(-1).isIntersecting) this.xin(); else if (!this.trongMan()) this.nha(); }, { rootMargin: '60% 0px' }).observe(this.el);
    new IntersectionObserver(x => { const e = x.at(-1); this.thay = e.isIntersecting; if (!this.thay) return; if (!this.daVao && e.intersectionRatio >= .3) { this.daVao = true; viec.vao?.(this); } if (tinh) this.veLai(); }, { threshold: [0, .3] }).observe(this.el);
    new ResizeObserver(() => { if (this.but && (Math.abs(this.el.clientWidth - this.W) > 1 || Math.abs(this.el.clientHeight - this.H) > 2)) { this.nha(); this.xin(); } }).observe(this.el);
  }
  trongMan() { const r = this.el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  xin() {
    if (this.but) return; const W = this.W = this.el.clientWidth, H = this.H = this.el.clientHeight; this.nho = W < 761; const D = this.D = Math.min(devicePixelRatio || 1, 2, Math.sqrt(8e6 / (W * H))); this.cv.width = Math.round(W * D); this.cv.height = Math.round(H * D); this.c = this.cv.getContext('2d'); this.but = new But(this.c, D); const r0 = this.el.getBoundingClientRect().top, o = q => this.el.querySelector(q)?.getBoundingClientRect(); this.tren = (o('.chu')?.bottom ?? r0) - r0; this.duoi = (o('.duoi')?.top ?? r0 + H) - r0;   // khoảng trống giữa chữ và nút, màn hẹp đặt hình vào đây
    this.viec.dat(this); this.noiRong = 0; this.veLai();
  }
  /* khung WebGL vừa mất hoặc vừa dựng lại: sắp chỗ lại cho đúng con cừu đang dùng */
  datLai() { if (!this.but) return; this.nha(); this.xin(); }
  nha() { if (!this.but) return; this.viec.nha?.(this); this.but.vut(); this.but = null; this.cv.width = this.cv.height = 0; }
  ve() { const { c, D } = this; if (!this.but) return; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, this.W, this.H); this.viec.ve(this); }
  khung(dt) { this.t += dt; const r = this.cv.getBoundingClientRect(); this.mo = [tro.x - r.left, tro.y - r.top]; this.dt = dt; this.viec.buoc?.(this, dt); this.ve(); }
  /* Bản giảm chuyển động: tính tới lúc yên rồi vẽ một lần, không có khung ở giữa. */
  veLai() { if (!this.but) return; if (!tinh) { if (!this.thay) { this.dt = 0; this.ve(); } return; } this.mo = [this.W * .4, this.H * .6]; this.dt = 1; for (let i = 0; i < 90; i++) this.viec.buoc?.(this, .05); this.ve(); }
  noi(chu) { if (this.loi.textContent !== chu) { this.loi.textContent = chu; this.noiRong = 0; } }
  /* Bong bóng ôm sát chữ, góc dưới bên trái (hoặc phải) nằm ở x, y */
  datNoi(x, y, phai = false) {
    const p = this.loi; if (!this.noiRong) { p.style.width = 'auto'; const r = document.createRange(), q = getComputedStyle(p); r.selectNodeContents(p); p.style.width = Math.ceil(r.getBoundingClientRect().width + parseFloat(q.paddingLeft) + parseFloat(q.paddingRight)) + 1 + 'px'; this.noiRong = p.offsetWidth; this.noiCao = p.offsetHeight; p.classList.toggle('phai', phai); }
    p.style.transform = `translate(${kep(phai ? x - this.noiRong : x, 10, this.W - this.noiRong - 10)}px,${y - this.noiCao}px)`;
  }
}
export const datLaiHet = () => ds.forEach(s => s.datLai());
/* Nhảy xa hoặc máy đang nghẽn thì tin báo cảnh tới gần tới trễ một nhịp. Sự kiện cuộn chạy trước khi màn hình được vẽ, nên cảnh nào đã hiện mà chưa có khung vẽ thì xin ngay ở đây, khách không thấy khung trống. */
addEventListener('scroll', () => { for (const s of ds) if (!s.but && s.trongMan()) s.xin(); }, { passive: true });
/* Kéo bằng chuột hay ngón tay trên một vùng của cảnh. nhan(x, y, e) trả false thì bỏ qua. */
export function keo(el, s, { nhan, di, tha }) {
  let co = false; const o = e => { const r = s.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  el.addEventListener('pointerdown', e => { if (e.button || nhan(...o(e), e) === false) return; co = true; try { el.setPointerCapture(e.pointerId); } catch { /* máy cũ */ } });
  el.addEventListener('pointermove', e => { if (co) { di(...o(e), e); if (tinh) s.veLai(); } }); for (const q of ['pointerup', 'pointercancel']) el.addEventListener(q, e => { if (!co) return; co = false; tha?.(...o(e), e); if (tinh) s.veLai(); });
}
let luc = 0; if (!tinh) requestAnimationFrame(function vong(ms) { requestAnimationFrame(vong); const dt = Math.min(.03, (ms - luc) / 1000 || .016); luc = ms; if (!document.hidden) for (const s of ds) if (s.thay && s.but) s.khung(dt); });
/* đi dần tới đích, không phụ thuộc số khung hình */
export const dan = (a, b, toc, dt) => Math.abs(b - a) < 1e-4 ? b : a + (b - a) * (1 - Math.exp(-toc * dt));
