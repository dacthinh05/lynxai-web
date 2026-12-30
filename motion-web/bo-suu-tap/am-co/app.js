/* Ấm Cổ. Mỗi cảnh một tệp, cùng đọc một cái khăn trong tiem.js. */
import { But } from './len.js';
import { theoDoi } from './tiem.js';
await Promise.allSettled([document.fonts.load('900 40px Glu', 'Ấm Cổ'), document.fonts.load('700 18px Gra', 'phân')]);
await import('./man-dau.js'); await import('./quang.js'); await import('./ngua.js'); await import('./ngay.js'); await import('./giat.js'); await import('./doi-tra.js'); const { veVun } = await import('./ao-cuu.js'); await import('./phieu.js'); veVun(But);

/* Mép mỗi cảnh là hàng mũi đan cùng màu nền, nên cả trang nối nhau như một cái khăn sọc. */
const D = Math.min(devicePixelRatio || 1, 2), co = innerWidth < 761 ? 17 : Math.max(24, innerWidth / 62);
const veMep = m => {
  const M = getComputedStyle(m.parentElement).backgroundColor.match(/\d+/g).slice(0, 3).map(Number), a = document.createElement('canvas'), h = co * 1.02; a.width = Math.round(co * D); a.height = Math.round(h * D); const g = a.getContext('2d'); g.scale(a.width / co, D);
  for (const x of [-co, 0, co]) for (const d of [-1, 1]) { g.save(); g.translate(x + co * (.5 + d * .25), h * .56); g.rotate(d * -.5); const l = g.createLinearGradient(-co * .25, 0, co * .25, 0), p = s => `rgb(${M.map(v => Math.round(Math.min(255, s > 1 ? v + (255 - v) * (s - 1) : v * s)))})`; l.addColorStop(0, p(1.16)); l.addColorStop(.5, p(1)); l.addColorStop(1, p(.8)); g.fillStyle = l; g.beginPath(); g.ellipse(0, 0, co * .27, h * .56, 0, 0, 7); g.fill(); g.restore(); }
  m.style.cssText = `height:${h}px;top:${-h * .62}px;background:url(${a.toDataURL()}) 50% 0/${co}px ${h}px repeat-x`;
};
document.querySelectorAll('.mep').forEach(veMep);
/* cảnh đổi trả đổi nền theo màu len, mép đan phải đổi theo */
theoDoi((s, cu) => { if (cu.mau && cu.mau != s.mau) veMep(document.querySelector('#doi-tra .mep')); });

/* Phim biển mây chỉ chạy lúc đang nhìn thấy, đi xa thì nhả. */
const phim = document.querySelector('#may'), it = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (!it) { new IntersectionObserver(([e]) => { if (e.isIntersecting && !phim.src) { phim.src = innerWidth <= 500 ? phim.dataset.doc : innerWidth * D > 1400 ? phim.dataset.to : phim.dataset.nho; phim.play().catch(() => {}); } else if (!e.isIntersecting && phim.src) { phim.pause(); phim.removeAttribute('src'); phim.load(); } }, { rootMargin: '35% 0px' }).observe(phim); }
document.documentElement.dataset.xong = 1;
