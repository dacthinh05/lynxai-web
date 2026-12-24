/* Phần dưới màn đầu: bảng giá lấy từ app.js, lời thoại hiện từng câu, phim con mèo tự chạy khi vào tầm nhìn, vịt bơi theo cuộn. */
import { MEO, MON, NAC } from './app.js?v=2';
import { ManhVe, giaiMa } from './phim.js';
const kep = (x, a, b) => Math.min(b, Math.max(a, x)), them = (cha, the, chu, lop) => { const e = document.createElement(the); e.textContent = chu; if (lop) e.className = lop; cha.append(e); return e; };

const bang = document.querySelector('#bang'), dauBang = bang.createTHead().insertRow(), than = bang.createTBody();
them(dauBang, 'th', 'Món').scope = 'col';
for (const n of NAC) them(dauBang, 'th', 'tới ' + n + ' kg').scope = 'col';
for (const m of Object.values(MON)) { const r = than.insertRow(); them(r, 'th', m.ten).scope = 'row'; for (const g of m.gia) them(r, 'td', g); }
const danhDau = () => { const n = NAC.findIndex(x => MEO.kg <= x) + 1; for (const r of bang.rows) [...r.cells].forEach((o, i) => o.classList.toggle('dung', i == n)); };
document.addEventListener('can', danhDau); danhDau();

if (!MEO.tinh) {
  document.documentElement.classList.add('cho');
  const xem = new IntersectionObserver(ds => { for (const d of ds) if (d.isIntersecting) { xem.unobserve(d.target); [...d.target.children].forEach((li, i) => setTimeout(() => li.classList.add('ra'), i * 620)); } }, { rootMargin: '0px 0px -22% 0px' });
  document.querySelectorAll('.thoai').forEach(t => xem.observe(t));

  /* Phim liền mạch: vào tầm nhìn thì phát, khuất thì nghỉ, đầu và cuối cùng một dáng nên lặp không thấy chỗ nối. */
  for (const e of document.querySelectorAll('.dien[data-phim]')) {
    const c = e.querySelector('canvas'), v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none' }), nuoc = e.dataset.nuoc != null, muc = new Float32Array(128); let may, o, thay = false, moi = false, h;
    const ve = gio => {
      if (!thay) return; requestAnimationFrame(ve); if (v.readyState < 2) return; const r = c.getBoundingClientRect(), q = Math.min(devicePixelRatio, 2), w = Math.round(Math.min(r.width * q, h.w * 1.2 / (h.hop[2] - h.hop[0]))); if (c.width != w) { c.width = w; c.height = Math.round(w * 930 / 1380); }
      if (moi || !o) { o = may.nap(v, h.w, h.h, o); moi = false; }
      let m = null; const [x0, y0, x1, y1] = h.hop; if (nuoc) { const s = e.parentElement.querySelector('.mat').getBoundingClientRect(), lan = (performance.now() / 7000 % 1) * 480; for (let i = 0; i < 128; i++) { const x = r.left + r.width * (x0 + (x1 - x0) * i / 127); muc[i] = ((s.top - 14 - Math.sin((x + lan) / 120 * Math.PI) * 8 - r.top) / r.height - y0) / (y1 - y0); } m = muc; }
      may.ve(o, null, 0, gio, m, [x0, y0, x1 - x0, y1 - y0]); e.classList.add('co');
    };
    const nhan = () => { moi = true; v.requestVideoFrameCallback(nhan); }; v.requestVideoFrameCallback ? v.requestVideoFrameCallback(nhan) : v.addEventListener('timeupdate', () => { moi = true; });
    new IntersectionObserver(async ds => {
      thay = ds.at(-1).isIntersecting; if (!thay) return v.pause(); if (!may) { may = new ManhVe(c); const bo = innerWidth <= 800 ? 'nho' : 'lon'; h = await (await fetch(`meo/${bo}.json`)).json(); v.src = `meo/${bo}/${e.dataset.phim}.mp4`; }
      v.play().catch(() => {}); requestAnimationFrame(ve);
    }, { rootMargin: '120px' }).observe(e);
  }

  /* Gỡ lông và Lúc ra về: cùng phim quay đầu của màn đầu, nhưng góc đầu đi theo cuộn. Gần tới nơi mới tải, và chỉ giữ mỗi hai khung một để nhẹ máy. */
  const canh = [...document.querySelectorAll('.dien[data-doan]')].map(e => ({ e, ten: e.dataset.doan, c: e.querySelector('canvas'), luoc: e.querySelector('.luoc'), dang: -1, F: [] }));
  const taiCanh = new IntersectionObserver(ds => { for (const x of ds) if (x.isIntersecting) { taiCanh.unobserve(x.target); mo(canh.find(o => o.e == x.target)).catch(e => console.warn(e)); } }, { rootMargin: '900px' });
  async function mo(o) {
    const bo = innerWidth <= 800 ? 'nho' : 'lon', h = await (await fetch(`meo/${bo}.json`)).json(), p = h.doan[o.ten], F = [], G = [], cuoi = p.goi.length - 1; o.may = new ManhVe(o.c);
    await giaiMa(`meo/${bo}/${o.ten}.mp4`, { ...h, ...p }, (f, i) => { if (i % 2 && i != cuoi) return; const k = i == cuoi ? Math.ceil(i / 2) : i / 2; F[k] = o.may.nap(f, h.w, h.h, F[k]); G[k] = p.goc[i]; });
    o.h = h; o.G = G; o.F = F; goi();
  }
  canh.forEach(o => taiCanh.observe(o.e));
  const vit = [...document.querySelectorAll('.mat .vit')]; let cho = 0, yCu = scrollY, huong = 1;
  function ve() {
    cho = 0; const H = innerHeight; if (scrollY != yCu) huong = scrollY > yCu ? 1 : -1; yCu = scrollY;
    for (const o of canh) {
      const r = o.e.getBoundingClientRect(); if (r.bottom < -80 || r.top > H + 80) continue;
      const t = kep((H * .92 - r.top) / (H * .92 + r.height * .35), 0, 1);   // 0 lúc vừa ló, 1 lúc sắp khuất
      if (o.luoc) o.luoc.style.transform = `translateX(${kep(1 - t * 1.9, 0, 1) * 130 - 18}%)`;
      const F = o.F, G = o.G; if (!F.length) continue;
      const [x0, y0, x1, y1] = o.h.hop, w = Math.round(Math.min(r.width * Math.min(devicePixelRatio, 2), o.h.w * 1.2 / (x1 - x0))); if (o.c.width != w) { o.c.width = w; o.c.height = Math.round(w * 930 / 1380); o.dang = -1; }
      const u = kep((t - .3) / .55, 0, 1), g = u * u * (3 - 2 * u) * G[G.length - 1]; if (Math.abs(g - o.dang) < .05) continue; o.dang = g;
      let i = 0; while (i < G.length - 2 && G[i + 1] <= g) i++; o.may.ve(F[i], F[i + 1], kep((g - G[i]) / Math.max(1e-4, G[i + 1] - G[i]), 0, 1), 0, null, [x0, y0, x1 - x0, y1 - y0]); o.e.classList.add('co');
    }
    for (const v of vit) { const r = v.parentElement.getBoundingClientRect(); if (r.top > H + 200 || r.bottom < 0) continue; const t = kep((H - r.top) / (H + r.height), 0, 1); v.style.transform = `translateX(${(t * 1.05 - .08) * innerWidth}px) rotate(${Math.sin(t * 26) * 7}deg) scaleX(${huong})`; }
  }
  const goi = () => { cho ||= requestAnimationFrame(ve); };
  addEventListener('scroll', goi, { passive: true }); addEventListener('resize', goi); goi();
}
