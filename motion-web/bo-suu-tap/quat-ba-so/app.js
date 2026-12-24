/* Ba Nấc: một con số L (0 tới 3) điều khiển cả trang: cánh quạt, dải lụa, độ nghiêng của chữ và màu nền. */
import * as THREE from '../_shared-3d/three.module.min.js';
import { makeFan, makeStage, COLORS } from './fan.js';
import { batTieng } from '../../assets/am-mau.js';
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const HOT = ['#ff5a2a', '#ffa564', '#f7e0b4', '#bfe6ee'], KEU = [['Nóng', 'quá.'], ['Đỡ', 'nóng.'], ['Dễ', 'chịu.'], ['Mát', 'rồi.']];
let n = 0, L = 0, touched = false; const wind = v => v < 1 ? v * .2 : v < 2 ? mix(.2, .52, v - 1) : mix(.52, 1, v - 2);

/* ---------- Chữ: mỗi con chữ là một cái lá đứng, gốc ở chân dòng ---------- */
const letters = [];
function split(el, text) { el.replaceChildren(...text.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.className = w === 'rồi.' ? 'w roi' : 'w'; for (const ch of w) { const l = document.createElement('span'); l.className = 'l'; l.textContent = ch; s.append(l); } return i ? [' ', s] : [s]; })); return $$('.l', el); }
for (const h of $$('[data-gio]')) { const t = h.textContent; h.setAttribute('aria-label', t); const g = { el: h, ls: split(h, t), k: .55, on: false }; $$('.w', h).forEach(w => w.setAttribute('aria-hidden', 'true')); letters.push(g); new IntersectionObserver(e => { g.on = e.at(-1).isIntersecting; }).observe(h); }
const keu = $('#keu'), big = { el: keu, ls: [], k: 1, on: true }; letters.push(big);
function shout(i, dir) {
  const old = $$('div', keu).filter(d => !d._out); old.forEach(d => { d._out = true; });
  const make = () => { const lines = KEU[i].map(t => { const d = document.createElement('div'); split(d, t); return d; }); keu.append(...lines); big.ls = lines.flatMap(d => $$('.l', d)); return lines; };
  if (still || !old.length) { old.forEach(d => d.remove()); return make(); }
  const box = keu.getBoundingClientRect(); old.forEach(d => { const r = d.getBoundingClientRect(); d._r = [r.left - box.left, r.top - box.top]; }); old.forEach(d => { d.style.cssText = `position:absolute;left:${d._r[0]}px;top:${d._r[1]}px`; });
  old.forEach((d, r) => { const a = $$('.w', d); a.forEach(w => { [...w.children].forEach((l, k) => { const up = Math.random(); const f = dir > 0 ? [{ transform: 'none', opacity: 1 }, { transform: `translate(${innerWidth * (.5 + up * .3)}px,${(up - .6) * innerHeight * .5}px) rotate(${(up - .3) * 200}deg)`, opacity: 1 }] : [{ transform: 'none', opacity: 1 }, { transform: `translateY(${innerHeight * .9}px) rotate(${(up - .5) * 60}deg)`, opacity: 1 }]; l.animate(f, { duration: 620 + up * 260, delay: (w.children.length - k) * 26 + r * 30, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }); }); }); setTimeout(() => d.remove(), 1250); });
  make().forEach((d, r) => $$('.l', d).forEach((l, k) => { const q = Math.random(); l.animate([{ transform: dir > 0 ? `translate(${-innerWidth * .55}px,${(q - .5) * 260}px) rotate(${(q - .5) * -120}deg)` : `translateY(${-innerHeight}px)` }, { transform: 'none' }], { duration: 760, delay: 330 + k * 48 + r * 70, easing: 'cubic-bezier(.12,.8,.24,1)', fill: 'backwards' }); }));
}
shout(0, 1);
function sway(t) {
  const W = wind(L); for (const g of letters) { if (!g.on) continue; g.ls.forEach((l, i) => { if (W < .004) { if (l._z !== 0) { l.style.transform = ''; l._z = 0; } return; } l._z = 1; const p = t * (3.2 + W * 7.5) - i * .2, a = (W * 15 + (Math.sin(p) * .62 + Math.sin(p * 2.13 + 1) * .38) * (2.4 + W * 5) * Math.min(1, W * 3)) * g.k; l.style.transform = `skewX(${(-a).toFixed(2)}deg) translateX(${(a * .05).toFixed(2)}%)`; }); }
}

/* ---------- Tiếng: khách bật mới có. Ba vòng thu ở ba nấc thật, to nhỏ và nhanh chậm theo chính L nên khớp với cánh đang vẽ ---------- */
const TO = [0, .3, .5, .8], VONG = [0, 9, 17, 30], vong = (a, v) => { const k = Math.min(2, Math.floor(v)); return mix(a[k], a[k + 1], v - k); };   // VONG: tốc độ cánh ở từng nấc, giống fan.js
let cho = { gan: 1, nac: 0 }, nghe = 0, gan = 1;   // đang đọc hàng nấc nào thì nghe đúng nấc đó, đi xa cây quạt thì nhỏ bớt
const tieng = batTieng({ nut: $('#tieng'), to: 1.4, tep: { n1: 'am/nac-1.mp3', n2: 'am/nac-2.mp3', n3: 'am/nac-3.mp3', phim: 'am/phim.mp3' }, luc: dau => {
  const dich = cho.nac || L; nghe = dau ? dich : cho.nac || Math.abs(dich - nghe) > .4 ? mix(nghe, dich, .16) : dich; gan = dau ? cho.gan : mix(gan, cho.gan, .12);
  const to = vong(TO, nghe) * gan * Math.min(1, nghe * 1.6), quay = vong(VONG, nghe);
  for (let k = 1; k < 4; k++) { const g = Math.max(0, 1 - Math.abs(Math.max(1, nghe) - k)); tieng.lap('n' + k, 9).den(to * Math.sin(g * Math.PI / 2), clamp(quay / VONG[k], .35, 1.5), .05); }
} });
const GAN = { top: 1, 'ba-nac': .6, rua: .3, mau: .6, thay: .3, mua: .6 }, dangO = new Set(), giua = new IntersectionObserver(es => {
  es.forEach(e => dangO[e.isIntersecting ? 'add' : 'delete'](e.target)); const o = [...dangO], hang = o.find(e => e.dataset.rem), phan = o.find(e => GAN[e.id]);
  if (hang) cho = { gan: 1, nac: +hang.dataset.rem }; else if (phan) cho = { gan: GAN[phan.id], nac: 0 };
}, { rootMargin: '-50% 0px -50% 0px' });
[...Object.keys(GAN).map(i => $('#' + i)), ...$$('[data-rem]')].forEach(e => giua.observe(e));

/* ---------- Bấm phím ---------- */
const keys = $$('#phim button'), nen = $('#nen');
let origin = [innerWidth * .22, innerHeight * .42];
function set(v, user) {
  if (user) touched = true; if (v === n) return; const dir = v > n ? 1 : -1; n = v; tieng.phat('phim', v * .5, .48, .4); document.body.dataset.nac = v; keys.forEach(b => { const on = +b.dataset.n === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  const c = document.createElement('i'); c.style.background = HOT[v]; nen.append(c); $('meta[name=theme-color]').content = HOT[v]; document.documentElement.style.background = HOT[v];
  const [x, y] = scrollY < innerHeight ? origin : [innerWidth * .06, innerHeight]; const done = () => { while (nen.firstChild !== c && nen.firstChild) nen.firstChild.remove(); };
  if (still) done(); else c.animate([{ clipPath: `ellipse(0px 0px at ${x}px ${y}px)` }, { clipPath: `ellipse(${innerWidth * 1.5}px ${innerHeight * 1.5}px at ${x}px ${y}px)` }], { duration: 1150, easing: 'cubic-bezier(.45,.05,.3,1)' }).finished.then(done, () => {});
  shout(v, dir); if (still) { L = v; draw?.(0, 0); rows.forEach(r => r(0)); }
}
$('#phim').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(innerWidth < 1001 && phim.classList.contains('gon') ? (n + 1) % 4 : +b.dataset.n, true); });
$('#phim').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); const v = clamp(n + d, 0, 3); set(v, true); keys[v].focus(); }); keys.forEach((b, i) => { b.tabIndex = i ? -1 : 0; });

/* ---------- Rèm sợi ở ba nấc: mỗi hàng giữ đúng sức gió của mình ---------- */
const rows = $$('[data-rem]').map((li, r) => {
  const c = $('canvas', li), x = c.getContext('2d'), W = [.17, .5, 1][r]; let w = 0, h = 0, d = 1, on = still, mx = -1e3, push = 0;
  const size = () => { const b = c.getBoundingClientRect(); d = Math.min(2, devicePixelRatio || 1); w = b.width; h = b.height; c.width = w * d; c.height = h * d; if (still) paint(0); };
  li.addEventListener('pointermove', e => { mx = e.clientX; push = 1; });
  function paint(t) {
    if (!w) return; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); push *= .97; const N = Math.round(w / (innerWidth < 700 ? 8 : 15)), len = h * .93; x.lineWidth = innerWidth < 700 ? 3.2 : 4; x.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      const x0 = (i + .5) / N * w * .72, f = Math.sin(i * 12.9898) * 43758.5453 % 1, g = .78 + .22 * Math.sin(t * (1 + W * 2.4) - i * .16), near = Math.exp(-(((x0 - mx) / 60) ** 2)) * push, a = W * 1.02 * g + near * .5; let px = x0, py = -4; x.beginPath(); x.moveTo(px, py);
      const S = 14; for (let s = 1; s <= S; s++) { const u = s / S, th = a * u ** .8 + W * .34 * u * Math.sin(t * (3 + W * 8) - u * 5 - i * .33 + f); px += Math.sin(th) * len / S; py += Math.cos(th) * len / S; x.lineTo(px, py); }
      x.strokeStyle = i % 3 === 1 ? '#e4311b' : '#fffaf0'; x.stroke(); x.beginPath(); x.arc(px, py, x.lineWidth * 1.15, 0, 7); x.fillStyle = x.strokeStyle; x.fill();
    }
  }
  new ResizeObserver(size).observe(c); new IntersectionObserver(e => { on = e.at(-1).isIntersecting || still; }).observe(li); return t => { if (on) paint(t); };
});

/* ---------- Quạt 3D ---------- */
let song = null, draw = null, fan = null, stage = null, heroOn = true, mau = 'kem';
const cv = $('#quat');
try {
  const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); stage = makeStage(rd); fan = makeFan(mau); stage.scene.add(fan.root);
  let W = 0, H = 0; const cam = new THREE.PerspectiveCamera(24, 1, .1, 60), look = new THREE.Vector3(), v = new THREE.Vector3();
  const fit = () => { const b = cv.getBoundingClientRect(); W = b.width; H = b.height; rd.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.75)); rd.setSize(W, H, false); cam.aspect = W / H; const s = W < 700, m = W < 1001; const tren = s ? 152 + Math.min(W * .245, H * .118) * 2.16 : 0, cho = H - tren - 92, D = s ? Math.max(11.6 * (H / W) / 2.05, 7.1 * H / cho) : m ? 10.6 : Math.max(8.15, 8.15 * 1.5 / Math.max(1.05, W / H)); cam.position.set(0, .55, D); look.set(s ? -.02 : m ? .62 : D * .206 * (W / H) / 1.6, s ? (tren - 92) / 2 * .4251 * D / H - .52 : m ? .42 : -.4, 0); cam.position.x = look.x; cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); v.set(0, .1, .4).project(cam); origin = [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  new ResizeObserver(() => { fit(); if (still) draw(0, 0); }).observe(cv); fit(); new IntersectionObserver(e => { heroOn = e.at(-1).isIntersecting; }).observe(cv);
  draw = (t, dt) => { fan.update(t, dt, still ? n : L, n, wind(still ? n : L)); rd.setRenderTarget(null); rd.render(stage.scene, cam); };
  if (still) { for (let i = 0; i < 240; i++) fan.update(i / 60, 1 / 60, 0, 0, 0); draw(0, 0); }

  /* Ảnh chụp tĩnh từ cùng một chiếc quạt: bốn màu men, các món tháo rời, hình ở phiếu mua */
  const snap = (c, build, camera) => { const b = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h) return; const r2 = snap.r ??= (() => { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r._st = makeStage(r); return r; })(); r2.setPixelRatio(1); r2.setSize(w, h, false); const st = r2._st, o = build(st); st.scene.add(o); camera.aspect = w / h; camera.updateProjectionMatrix(); r2.render(st.scene, camera); c.width = w; c.height = h; c.getContext('2d').drawImage(r2.domElement, 0, 0); st.scene.remove(o); st.reset?.(); c._co = true; };
  const front = m => { const f = makeFan(m, { ribbons: false, still: true }); f.root.rotation.y = -.42; return f.root; }, pc = (d, y, fov = 20) => { const c = new THREE.PerspectiveCamera(fov, 1, .1, 60); c.position.set(0, y + .5, d); c.lookAt(0, y, 0); return c; };
  const labs = $$('.cards label'), shotCards = () => labs.forEach(l => snap($('canvas', l), () => front($('input', l).value), pc(10.6, -.44))), shotPick = () => snap($('#chon-hinh'), () => front(mau), pc(9.6, -.42));
  const shotParts = () => { const c = $('#do'), s = innerWidth < 641, cam2 = new THREE.PerspectiveCamera(16, 1, .1, 90); cam2.position.set(0, s ? 27 : 15.6, .01); cam2.lookAt(0, 0, 0); snap(c, st => { st.flat(true); return makeFan.parts(mau, s); }, cam2); };
  /* Quạt đang chọn quay theo nấc gió của trang, ở dãy màu và ở phiếu mua */
  let quay = null; const conSong = new Set(), xem = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? conSong.add(e.target) : conSong.delete(e.target)), { threshold: .3 }); [$('.cards'), $('#chon-hinh')].forEach(e => xem.observe(e));
  song = dt => {
    if (!conSong.size || L < .02 || !snap.r) return; const mua = conSong.has($('#chon-hinh')), c = mua ? $('#chon-hinh') : $('canvas', $('.cards :checked').parentNode); if (!c._co) return;
    if (!quay) { quay = makeFan(mau, { ribbons: false, still: true, quay: true }); quay.root.rotation.y = -.42; quay.mau = mau; } if (quay.mau !== mau) { quay.paint(mau); quay.mau = mau; }
    quay.spin(dt, L); const cam = mua ? pc(9.6, -.42) : pc(10.6, -.44), r2 = snap.r, st = r2._st, w = c.width, h = c.height; r2.getSize(kich); if (kich.x !== w || kich.y !== h) r2.setSize(w, h, false); st.scene.add(quay.root); cam.aspect = w / h; cam.updateProjectionMatrix(); r2.render(st.scene, cam); st.scene.remove(quay.root); const x = c.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(r2.domElement, 0, 0);
  };
  const kich = new THREE.Vector2(), lazy = (el, f) => new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { o.disconnect(); f(); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; f(); } }); el._f = f; } }, { rootMargin: '500px' }).observe(el);
  lazy($('.cards'), shotCards); lazy($('#do'), shotParts); lazy($('#chon-hinh'), shotPick);
  $('.cards').addEventListener('change', e => { mau = e.target.value; fan.paint(mau); $('#ten-mau').textContent = $('span', e.target.parentNode).textContent; $('#chon-hinh')._f && shotPick(); $('#do')._f && shotParts(); if (still) draw(0, 0); });
} catch (e) { document.documentElement.classList.add('khong-3d'); console.info('Máy này không vẽ được quạt 3D:', e.message); }

/* ---------- Vòng lặp ---------- */
let yc = scrollY; const phim = $('#phim'), gon = () => { phim.classList.toggle('gon', scrollY > innerHeight * .1); if (Math.abs(scrollY - yc) > 6) { phim.classList.toggle('xuong', innerWidth < 1001 && scrollY > yc && scrollY > innerHeight * .5); yc = scrollY; } };   // điện thoại: đang đọc xuống thì cất phím, kéo lên lại hiện
addEventListener('scroll', gon, { passive: true }); gon();
new IntersectionObserver(e => phim.classList.toggle('an', innerWidth < 1001 && e.at(-1).isIntersecting), { rootMargin: '0px 0px -45% 0px' }).observe($('#mua'));
new IntersectionObserver(e => phim.classList.toggle('nghi', innerWidth < 1001 && e.at(-1).isIntersecting), { rootMargin: '-35% 0px 0px 0px' }).observe($('#ba-nac ol'));   // đang đọc bảng số thì cất phím tròn đi
let last = 0; function loop(ms) { requestAnimationFrame(loop); const t = ms / 1000, dt = Math.min(.04, t - last || .016); last = t; const up = n > L; L += clamp((n - L) * (1 - Math.exp(-dt * (up ? 2.6 : 1.5))), -dt * 2.2, dt * 2.6); if (Math.abs(n - L) < .003) L = n; sway(t); rows.forEach(r => r(t)); if (heroOn && draw) draw(t, dt); else song?.(dt); }
if (!still) requestAnimationFrame(loop); else rows.forEach(r => r(0));

/* ---------- Đặt mua ---------- */
const form = $('#form'); let sl = 1; const phieu = () => { $('#xong').textContent = $('#loi').textContent = ''; $('#bh-ten').textContent = form.ten.value.trim() || 'Tên bạn'; $('#bh-cay').textContent = `Màu ${$('#ten-mau').textContent}, ${sl} cây`; }; form.addEventListener('input', phieu); $('.cards').addEventListener('change', () => setTimeout(phieu)); const vnd = v => v.toLocaleString('vi-VN') + ' đ';
$('.qty').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sl = clamp(sl + +b.dataset.d, 1, 20); $('#sl').textContent = sl; phieu(); $('#tong').textContent = vnd(sl * 890000); });
form.addEventListener('submit', e => {
  e.preventDefault(); const L2 = $('#loi'), stop = (m, f) => { L2.textContent = m; $('#xong').textContent = ''; f.focus(); }; L2.textContent = '';
  if (!form.ten.value.trim()) return stop('Bạn chưa ghi tên người nhận.', form.ten); if (!/^\d{9,12}$/.test(form.sdt.value.replace(/[\s.+-]/g, ''))) return stop('Số điện thoại cần 9 đến 12 chữ số.', form.sdt); if (!form.noi.value.trim()) return stop('Bạn chưa ghi địa chỉ giao.', form.noi);
  $('#xong').textContent = `Đã ghi ${sl} cây màu ${$('#ten-mau').textContent}, tổng ${vnd(sl * 890000)}. Đây là trang mẫu nên chưa có đơn nào được gửi.`;
});

/* Tự bật nấc 1 rồi 2 cho người mới vào thấy gió; dừng ngay khi họ tự bấm */
if (!still) { const wait = s => new Promise(r => setTimeout(r, s)); await document.fonts.ready; await wait(1700); if (!touched) set(1); await wait(2600); if (!touched) set(2); await wait(2800); if (!touched) set(3); }
