/* Phần dưới trang: chọn giờ, món, ghế; tất cả gom lại thành một tin nhắn */
import { WALK_IN, CLOSE, visitDay } from './gio.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement.style, still = matchMedia('(prefers-reduced-motion:reduce)');
const clock = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')}`, full = m => clock(m) + (m < 720 ? ' AM' : ' PM');
const range = $('#gio'), menu = $$('#mon button'), chairs = $$('#ghe button');
let item = menu[0], chair = chairs[0];

/* Phim chỉ nạp và chạy khi vào tầm nhìn */
const live = new Map(); let stop = false;
const sync = () => live.forEach((ok, v) => { if (ok && !stop && !still.matches && !document.hidden) { if (!v.src) v.src = innerWidth <= 500 && v.dataset.nho || v.dataset.src; v.play().catch(() => { }); } else v.pause(); });
const eye = new IntersectionObserver(es => { es.forEach(e => live.set(e.target, e.isIntersecting)); sync(); }); $$('video').forEach(v => eye.observe(v));
const tell = () => $$('.dung').forEach(b => { b.hidden = still.matches; b.textContent = stop ? 'Play video' : 'Pause video'; });
$$('.dung').forEach(b => b.addEventListener('click', () => { stop = !stop; tell(); sync(); })); tell();
still.addEventListener('change', () => { tell(); sync(); }); document.addEventListener('visibilitychange', sync);

/* Màu gel lấy từ ô đang chọn ở màn đầu, nâng sáng để đọc được trên nền tối */
function paint() {
  const k = $('#shades input:checked')?.nextElementSibling; if (!k) return;
  root.setProperty('--k1', `color-mix(in oklab,${k.style.getPropertyValue('--sb')} 72%,#fff0e8)`); root.setProperty('--k2', k.style.getPropertyValue('--sc')); root.setProperty('--dam', `color-mix(in oklab,${k.style.getPropertyValue('--sb')} 55%,#1a0d14)`); write();
}
const SHADE = () => $('#shades input:checked')?.value || 'Garnet';

function time() {
  const m = +range.value; $('#so').firstChild.data = clock(m); range.setAttribute('aria-valuetext', full(m)); range.style.setProperty('--p', (m - range.min) / (range.max - range.min) * 100 + '%');
  $('#cach').textContent = m <= WALK_IN ? 'Walk right in, or text first' : 'Text us first, it’s late';
  for (const b of menu) { const out = m + +b.dataset.m, late = out > CLOSE; b.classList.toggle('muon', late); b.querySelector('em').textContent = late ? `needs you here by ${full(CLOSE - b.dataset.m)}` : `out by ${full(out)}`; }
  write();
}
function write() {
  const m = +range.value, toes = /pedi/.test(item.dataset.id), late = item.classList.contains('muon'), id = chair.dataset.id;
  const seat = { window: 'the window chair', corner: 'the corner chair', pair: 'the two chairs together', back: 'one of the big chairs' }[toes ? 'back' : id];
  const name = item.dataset.id == 'cat' ? `cat eye gel in ${SHADE()}` : { gel: 'a gel manicure', mani: 'a plain manicure', builder: 'a builder gel overlay', set: 'a full set', pedi: 'a pedicure', gpedi: 'a gel pedicure', off: 'my old gel taken off' }[item.dataset.id];
  const day = late ? 'another day' : visitDay(m), at = late ? Math.min(m, CLOSE - item.dataset.m) : m;
  const parts = ['Hi! Can I get ', [seat, '#chairs'], ` ${day} around `, [full(at), '#when'], '? I’d like ', [name, item.dataset.id == 'cat' ? '#h' : '#mon'], '. Thanks!'];
  $('#bong').replaceChildren(...parts.map(p => { if (typeof p == 'string') return p; const a = document.createElement('a'); a.textContent = p[0]; a.href = p[1]; return a; }));
  $('#gui').href = 'sms:+14085550142?&body=' + encodeURIComponent(parts.map(p => typeof p == 'string' ? p : p[0]).join('').replace('’', "'"));
}
const press = (all, b) => all.forEach(x => x.setAttribute('aria-pressed', x == b));
menu.forEach(b => b.addEventListener('click', () => { item = b; press(menu, b); write(); }));
const LAMP = { window: ['64%', '52%'], corner: ['78%', '84%'], pair: ['62%', '20%'], back: ['88%', '34%'] };
chairs.forEach(b => b.addEventListener('click', () => { chair = b; press(chairs, b); $('#noi').textContent = b.dataset.say; const [x, y] = LAMP[b.dataset.id]; $('.toi').style.setProperty('--lx', x); $('.toi').style.setProperty('--ly', y); write(); }));
$('#shades').addEventListener('change', paint);

/* Kéo ngang trên con số lớn cũng là vặn giờ */
const den = $('#den'); let from = null, touched = false;
den.addEventListener('pointerdown', e => { from = [e.clientX, +range.value]; touched = true; den.setPointerCapture(e.pointerId); });
den.addEventListener('pointermove', e => { if (from) { range.value = from[1] + (e.clientX - from[0]) / den.clientWidth * 640; time(); } });
for (const k of ['pointerup', 'pointercancel']) den.addEventListener(k, () => { from = null; });
range.addEventListener('input', () => { touched = true; time(); });

/* Lần đầu thấy, đồng hồ tự vặn từ 5 giờ chiều tới 8:15 để khách thấy các món đổi theo */
const first = new IntersectionObserver(e => {
  if (!e.at(-1).isIntersecting) return; first.disconnect(); if (still.matches || touched) return;
  const t0 = performance.now(), go = ms => { if (touched) return; const k = Math.min(1, (ms - t0) / 2200), q = 1 - (1 - k) ** 3; range.value = 1020 + 195 * q; time(); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
}, { threshold: .5 }); first.observe(den);

/* Vệt mắt mèo trên chữ: theo con trỏ, không có con trỏ thì tự trôi */
let moved = -1e9; addEventListener('pointermove', e => { moved = performance.now(); root.setProperty('--x', 100 - e.clientX / innerWidth * 100); }, { passive: true });
let near = false; const w = new IntersectionObserver(es => { near = es.at(-1).isIntersecting; if (near) requestAnimationFrame(drift); }); w.observe($('#mon'));
function drift(ms) { if (!near || still.matches || stop) return; if (ms - moved > 2500) root.setProperty('--x', 50 + 45 * Math.sin(ms / 1500)); requestAnimationFrame(drift); }
paint(); time();
