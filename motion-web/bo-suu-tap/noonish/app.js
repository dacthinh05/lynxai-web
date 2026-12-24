const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* Đội mẫu. 12 khung cắt từ phim quay đứng máy lúc trời tối dần; 'nguoc' là phim quay lúc trời sáng dần. */
export const TEAM = [
  { name: 'Kai', city: 'Honolulu', zone: 'Pacific/Honolulu', film: 'honolulu', toi: .86, giua: '34%', cao: '48%' },
  { name: 'Paula', city: 'Santiago', zone: 'America/Santiago', film: 'santiago', nguoc: true, toi: .74, giua: '66%', cao: '52%' },
  { name: 'Ivo', city: 'Dubrovnik', zone: 'Europe/Zagreb', film: 'dubrovnik', dem: .45, giua: '62%', cao: '46%' },
  { name: 'Linh', city: 'Saigon', zone: 'Asia/Ho_Chi_Minh', film: 'saigon', dem: .3, giua: '50%', cao: '42%' },
];
/* Lệch giờ thật của hôm nay, gồm cả giờ mùa hè */
export const offset = zone => { const d = new Date(), p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d).map(x => [x.type, +x.value])); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - d) / 9e5) / 4; };
export const base = offset(TEAM[0].zone); TEAM.forEach(p => p.off = offset(p.zone) - base);
export const wrap = h => ((h % 24) + 24) % 24, up = h => h >= 8 && h < 22;
export const doing = h => h < 5 ? 'Fast asleep' : h < 7 ? 'Still asleep' : h < 8 ? 'Just waking up' : h < 9 ? 'First coffee' : h < 12 ? 'At work' : h < 13 ? 'At lunch' : h < 18 ? 'At work' : h < 20 ? 'Having dinner' : h < 22 ? 'Winding down' : 'Off to bed';
export const clock = h => { const m = Math.round(wrap(h) * 4) / 4 % 24, H = Math.floor(m), M = Math.round((m - H) * 60); return [(H % 12 || 12) + (M ? ':' + String(M).padStart(2, '0') : ''), H < 12 ? 'AM' : 'PM']; };
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const upAt = t => TEAM.filter(p => up(wrap(t + p.off)));

/* Tiêu đề tự viết lại theo giờ */
function headline(t) {
  const yes = upAt(t), no = TEAM.filter(p => !yes.includes(p)), when = clock(t).join(' ') + ' in Honolulu';
  if (!no.length) return [when, 'works for everyone.'];
  if (!yes.length) return [when + '?', 'Nobody is up for that.'];
  if (no.length == 1) return [when, `works for everyone but ${no[0].name}.`];
  if (yes.length == 1) return [when, `only works for ${yes[0].name}.`];
  return [when, `works for ${and(yes.map(p => p.name))}.`];
}

const sky = $('#sky'), range = $('#t');
for (const p of TEAM) {
  p.el = document.createElement('article'); p.el.className = 'win'; p.el.style.setProperty('--giua', p.giua); p.el.style.setProperty('--cao', p.cao);
  p.el.innerHTML = `<canvas width="900" height="900" role="img" aria-label="Skyline of ${p.city}"></canvas><div class="clock"></div><div class="who"><b>${p.name}</b> <span>${p.city}</span><em></em></div>`;
  sky.append(p.el); p.c = p.el.querySelector('canvas').getContext('2d'); p.clock = p.el.querySelector('.clock'); p.em = p.el.querySelector('em');
  p.anh = Array.from({ length: 12 }, (_, i) => { const im = new Image(); im.onload = () => { im.ok = true; p.f = -1; wake(); }; im.src = `anh/${p.film}-${String(p.nguoc ? 12 - i : i + 1).padStart(2, '0')}.webp`; return im; });
}
const count = Array.from({ length: 24 }, (_, h) => upAt(h).length), most = Math.max(...count);
$('#bars').append(...count.map(n => { const i = document.createElement('i'); i.style.setProperty('--n', n); i.classList.toggle('best', n == most); return i; }));

/* 0 là ban ngày, 11 là đêm hẳn */
export const dark = h => h < 5 ? 11 : h < 7.5 ? 11 * (7.5 - h) / 2.5 : h < 16 ? 0 : h < 21.5 ? 11 * (h - 16) / 5.5 : 11;
function paint(p, h) {
  const f = dark(h) * (p.toi || 1), i = Math.min(10, Math.floor(f)), a = p.anh[i], b = p.anh[i + 1]; if (Math.abs(f - p.f) < .01 || !a.ok) return; p.f = b.ok ? f : -1;
  const c = p.c; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(a, 0, 0, 900, 900);
  if (b.ok) { c.globalAlpha = f - i; c.drawImage(b, 0, 0, 900, 900); }
  const day = clamp(1 - f / 4, 0, 1), night = clamp((f - 5) / 6, 0, 1) * (p.dem || 0);
  if (day) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = day * .5; c.fillStyle = '#e4f3ff'; c.fillRect(0, 0, 900, 900); }
  if (night) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = night; c.fillStyle = '#101c3a'; c.fillRect(0, 0, 900, 900); }
}
let t = 9, goal = 9, vel = 0, seen = true, raf = 0, last = 0, held = -1e9, text = '', x0 = null;
function frame(ms) {
  raf = 0; const dt = Math.min(.05, (ms - last) / 1000); last = ms;
  if (still.matches) t = goal; else t += (goal - t) * (1 - Math.exp(-dt * (x0 == null ? 2.6 : 16)));
  if (Math.abs(goal - t) < .004) t = goal;
  for (const p of TEAM) {
    const h = wrap(t + p.off), hs = wrap(Math.round(t * 4) / 4 + p.off), [a, b] = clock(hs); paint(p, h);
    const s = a + b; if (p.s != s) { p.s = s; p.clock.innerHTML = `${a}<small>${b}</small>`; const d = doing(hs); if (p.em.textContent != d) p.em.textContent = d; p.el.classList.toggle('up', up(hs)); }
  }
  /* Tiêu đề theo giờ đích, nên không nhấp nháy khi trời đang đổi */
  const g = wrap(Math.round((x0 == null ? goal : t) * 4) / 4), [a, b] = headline(g);
  if (text != a + b) { text = a + b; const s = document.createElement('span'), r = document.createElement('span'); s.textContent = a + ' '; r.textContent = b; $('#h').replaceChildren(s, r); range.value = g; range.setAttribute('aria-valuetext', a + ' ' + b); [...$('#bars').children].forEach((i, n) => i.classList.toggle('now', n == Math.floor(g))); }
  if (seen && !document.hidden && t != goal) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

/* Tự đổi giờ khi đang trong tầm nhìn; người xem chạm vào thì nhường 9 giây */
const TOUR = [5, 11, 6, 6, 5]; let step = 0;
setInterval(() => { if (still.matches || !seen || document.hidden || x0 != null || performance.now() - held < 9000) return; goal = Math.round(goal) + TOUR[step++ % TOUR.length]; wake(); }, 4600);
let say; const mine = () => { held = performance.now(); clearTimeout(say); say = setTimeout(() => $('#live').textContent = headline(wrap(goal)).join(' '), 700); wake(); };
range.addEventListener('input', () => { const d = wrap(+range.value - goal); goal += d > 12 ? d - 24 : d; mine(); });
sky.addEventListener('pointerdown', e => { x0 = [e.clientX, goal]; sky.setPointerCapture(e.pointerId); mine(); });
sky.addEventListener('pointermove', e => { if (x0) { goal = Math.round((x0[1] + (e.clientX - x0[0]) / sky.clientWidth * 16) * 4) / 4; mine(); } });
for (const k of ['pointerup', 'pointercancel']) sky.addEventListener(k, () => { x0 = null; mine(); });
new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(sky);
document.addEventListener('visibilitychange', wake); wake();
if (matchMedia('(hover:none)').matches) $('#hint').textContent = 'Drag the sky, or slide along the bars';
else $('#hint').textContent = 'Drag the sky or pick a bar. Taller bars work for more people.';
