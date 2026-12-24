import { N, KHUNG, BAM, DUONG } from './bam.js';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* Bốn ngày. 'at' là điểm trên đường đèo trong phim, 'km' là quãng đường đã đi từ Hà Giang. */
const DAYS = [
  { at: 19, km: 0, stop: 'Ha Giang', go: 'Ha Giang to Yen Minh', d: 100, say: 'Quan Ba Pass and your first real hairpin turns. You sleep in Yen Minh, in a homestay with hot showers.' },
  { at: 63, km: 100, stop: 'Yen Minh', go: 'Yen Minh to Dong Van', d: 95, say: 'North to the Lung Cu Flag Tower. You can see China from the top. You stay in Dong Van’s old town.' },
  { at: 121, km: 195, stop: 'Dong Van', go: 'Dong Van to Du Gia', d: 95, say: 'Ma Pi Leng Pass before the tour vans get there, then a boat on the Nho Que River. Village homestay.' },
  { at: 167, km: 290, stop: 'Du Gia', go: 'Du Gia to Ha Giang', d: 70, say: 'Swim at the waterfall first. We’re back in town by 2 PM, in time for the bus to Hanoi.' },
  { at: 216, km: 360, stop: 'Ha Giang' },
];
const A0 = DAYS[0].at, A1 = DAYS[4].at, film = $('#film'), v = $('#v'), ground = $('#ground'), bike = $('#bike');
const legOf = a => clamp(DAYS.findIndex(d => d.at > a) - 1, 0, 3), lastLeg = a => a >= A1 ? 3 : legOf(a);
const kmOf = a => { const i = lastLeg(a), p = DAYS[i], q = DAYS[i + 1]; return p.km + (q.km - p.km) * clamp((a - p.at) / (q.at - p.at), 0, 1); };
const atOf = km => { let i = 0; while (i < 3 && km >= DAYS[i + 1].km) i++; const p = DAYS[i], q = DAYS[i + 1]; return p.at + (q.at - p.at) * (km - p.km) / (q.km - p.km); };
const on = a => { const i = clamp(Math.floor(a), 0, DUONG.length - 2), k = a - i, p = DUONG[i], q = DUONG[i + 1]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };

/* Ma trận của khung phim đang chiếu, nối thẳng giữa hai khung đã đo */
function track(f) {
  f = ((f % (2 * N - 2)) + 2 * N - 2) % (2 * N - 2); if (f > N - 1) f = 2 * N - 2 - f;
  let i = 0; while (i < KHUNG.length - 2 && KHUNG[i + 1] <= f) i++;
  const k = clamp((f - KHUNG[i]) / (KHUNG[i + 1] - KHUNG[i]), 0, 1); return BAM[i].map((x, j) => x + (BAM[i + 1][j] - x) * k);
}
const put = (h, [x, y]) => { const w = h[6] * x + h[7] * y + h[8]; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
function back(h, [x, y]) {   // từ khung phim về khung tham chiếu
  const [a, b, c, d, e, f, g, i, j] = h, A = e * j - f * i, B = c * i - b * j, C = b * f - c * e, D = f * g - d * j, E = a * j - c * g, F = c * d - a * f, G = d * i - e * g, H = b * g - a * i, I = a * e - b * d, w = G * x + H * y + I;
  return [(A * x + B * y + C) / w, (D * x + E * y + F) / w];
}

const stops = DAYS.map((d, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${d.km} km</b><span>${d.stop}</span>`;
  b.setAttribute('aria-label', i < 4 ? `Go to day ${i + 1}, ${d.go}` : 'Go to the finish in Ha Giang'); b.addEventListener('click', () => { ride = d.at; hold(); }); $('#stops').append(b); return b;
});
const line = (a, b) => { let s = 'M' + on(a).map(x => x.toFixed(1)); for (let i = Math.floor(a) + 1; i < b; i++) s += 'L' + DUONG[i]; return s + 'L' + on(b).map(x => x.toFixed(1)); };
$('#ahead').setAttribute('d', line(0, DUONG.length - 1));

let at = A0 + 12, ride = null, held = -1e9, drag = false, day = -1, frameNo = 0, W = 0, HH = 0, S = 1, cam = [0, 0], h = track(0), last = performance.now(), seen = true, raf = 0, paused = still.matches;
const hold = () => { held = performance.now(); wake(); };
function size() {
  W = film.clientWidth; HH = film.clientHeight; const phone = innerWidth <= 900; S = phone ? Math.max(HH / 1080, W / 1920) * 1.12 : Math.max(W / 1920, HH / 1080) * 1.06;
  v.style.width = 1920 * S + 'px'; v.style.height = 1080 * S + 'px'; cam = null; wake();
}
function show() {
  const p = put(h, on(at)), phone = innerWidth <= 900, vw = 1920 * S, vh = 1080 * S;
  const want = phone ? [clamp(W / 2 - p[0] * S, W - vw, 0), clamp(HH * .56 - p[1] * S, HH - vh, 0)] : [clamp(W * .335 - put(h, on(DAYS[3].at))[0] * S, W - vw, 0), (HH - vh) / 2];   // màn lớn: giữ khúc cua Du Gia luôn nằm ngoài khung giá
  cam = cam && phone ? cam.map((c, i) => c + (want[i] - c) * .08) : want;   // điện thoại: máy quay đi theo xe
  v.style.transform = `translate(${cam[0]}px,${cam[1]}px)`;
  const m = [0, 1, 2].map(j => [S * h[j] + cam[0] * h[6 + j], S * h[3 + j] + cam[1] * h[6 + j], h[6 + j]]);
  ground.style.transform = `matrix3d(${m[0][0]},${m[0][1]},0,${m[0][2]},${m[1][0]},${m[1][1]},0,${m[1][2]},0,0,1,0,${m[2][0]},${m[2][1]},0,${m[2][2]})`;
  const scr = a => { const q = put(h, on(a)); return [q[0] * S + cam[0], q[1] * S + cam[1]]; };
  DAYS.forEach((d, i) => { const q = scr(d.at); stops[i].style.transform = `translate(${q[0]}px,${q[1]}px)`; });
  const b = scr(at), f = scr(Math.min(at + 1.5, DUONG.length - 1)), g = scr(at - 1.5);
  bike.style.transform = `translate(${b[0]}px,${b[1]}px)`; bike.style.setProperty('--huong', Math.atan2(f[1] - g[1], f[0] - g[0]) + 'rad');
  const done = line(A0, at); $('#done').setAttribute('d', done); $('#edge').setAttribute('d', done);
  const km = Math.round(kmOf(at)); $('#km').textContent = km + ' km'; bike.setAttribute('aria-valuenow', km); bike.setAttribute('aria-valuetext', `${km} km, day ${lastLeg(at) + 1}`);
  const n = lastLeg(at); if (n != day) { day = n; const d = DAYS[n]; $('#dn').textContent = 'Day ' + (n + 1); $('#dk').textContent = d.d + ' km'; $('#dt').textContent = d.go; $('#dp').textContent = d.say; stops.forEach((b, i) => b.classList.toggle('on', i == n)); }
}
function frame(ms) {
  raf = 0; const dt = Math.min(.05, (ms - last) / 1000); last = ms;
  if (!v.requestVideoFrameCallback && !v.paused) frameNo = v.currentTime * 24;
  h = track(frameNo);
  if (ride != null) { const d = ride - at; at = still.matches || Math.abs(d) < .15 ? ride : at + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(14, Math.abs(d) * 3)); if (at == ride) ride = null; held = ms; }
  else if (!paused && !drag && !bike.matches(':focus-visible') && ms - held > 3500) { at += dt * 5.2; if (at >= A1 + 5) at = A0; at = Math.min(at, A1 + 5); }
  show(); if (seen && !document.hidden && (!paused || ride != null || drag || (cam && innerWidth <= 900 && ms - held < 1500))) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

/* Kéo xe: tìm điểm gần tay nhất, chỉ quanh chỗ xe đang đứng để không nhảy sang khúc cua khác */
function near(e, range) {
  const r = film.getBoundingClientRect(), p = back(h, [(e.clientX - r.left - cam[0]) / S, (e.clientY - r.top - cam[1]) / S]); let best = at, m = 1e9;
  for (let a = Math.max(A0, at - range); a <= Math.min(A1, at + range); a += .5) { const q = on(a), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) { m = d; best = a; } } return [best, m];
}
bike.addEventListener('pointerdown', e => { drag = true; ride = null; bike.setPointerCapture(e.pointerId); hold(); });
bike.addEventListener('pointermove', e => { if (drag) { at = near(e, 26)[0]; hold(); } });
for (const k of ['pointerup', 'pointercancel']) bike.addEventListener(k, () => { drag = false; hold(); });
film.addEventListener('click', e => { if (e.target.closest('button,.bike')) return; const [a, m] = near(e, 999); if (m < 46) { ride = a; hold(); } });
bike.addEventListener('keydown', e => {
  const km = kmOf(at), to = { ArrowRight: km + 10, ArrowUp: km + 10, ArrowLeft: km - 10, ArrowDown: km - 10, Home: 0, End: 360 }[e.key]; if (to == null) return;
  e.preventDefault(); ride = null; at = atOf(clamp(to, 0, 360)); hold();
});

/* Phim tự chạy khi vào tầm nhìn; giảm chuyển động thì đứng yên ở khung đầu */
function film2() { const b = $('#pause'); b.textContent = paused ? 'Play video' : 'Pause video'; if (paused || !seen) v.pause(); else { if (!v.src) v.src = innerWidth * Math.min(devicePixelRatio, 2) > 1300 ? 'anh/deo.mp4' : 'anh/deo-nho.mp4'; v.play().catch(() => { }); } wake(); }
if (v.requestVideoFrameCallback) { const tick = (_, m) => { frameNo = m.mediaTime * 24; v.requestVideoFrameCallback(tick); }; v.requestVideoFrameCallback(tick); }
$('#pause').addEventListener('click', () => { paused = !paused; film2(); });
still.addEventListener('change', () => { paused = still.matches; film2(); });
new IntersectionObserver(e => { seen = e[0].isIntersecting; film2(); }).observe(film);
document.addEventListener('visibilitychange', wake); new ResizeObserver(size).observe(film); size(); film2();
