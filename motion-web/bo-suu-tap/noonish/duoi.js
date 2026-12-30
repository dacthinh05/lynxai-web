/* Phần dưới trang: chồng ảnh thức khuya, một ngày cắt lát, link mời, thành phố đang giữa trưa */
import { TEAM, wrap, doing, clock, dark, offset, base } from './app.js';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)'), say = h => clock(h).join(' '), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), num = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? n, yawns = n => `${num(n)} yawn${n == 1 ? '' : 's'}`;
/* Một cái ngáp cho 10 giờ đêm hoặc 7 giờ sáng, bốn cái cho giữa đêm */
const cost = h => h >= 8 && h < 22 ? 0 : h == 7 || h == 22 ? 1 : h == 6 || h == 23 ? 2 : h == 5 || h == 0 ? 3 : 4;
const local = (p, t) => wrap(t + p.off), seenBy = (el, f, o) => new IntersectionObserver(e => f(e.at(-1).isIntersecting), o).observe(el);

/* ---- Chồng ảnh ---- */
const piles = TEAM.map(p => {
  const d = document.createElement('div'); d.className = 'nguoi'; d.innerHTML = `<div class="chong"></div><h3>${p.name}, <span>0 yawns</span></h3><button type="button" aria-pressed="false">Give ${p.name} a week off</button>`; $('#ban').append(d);
  const o = { p, pile: d.firstChild, n: d.querySelector('span'), b: d.querySelector('button'), sum: 0, skip: false };
  o.b.addEventListener('click', () => { o.skip = !o.skip; o.b.setAttribute('aria-pressed', o.skip); hand = true; }); return o;
});
let week = 0, hand = false, running = false;
function choose() {
  let best = null;
  for (let t = 0; t < 24; t++) {
    const c = piles.map(o => cost(Math.floor(local(o.p, t)))), v = c.reduce((s, x, i) => s + (x ? piles[i].sum * 2 + x : 0) * x + (x && piles[i].skip ? 1e6 : 0), 0);
    if (!best || v < best.v) best = { v, t, c };
  }
  return best;
}
function next(quiet) {
  const { t, c } = choose(), rest = piles.filter((o, i) => o.skip && !c[i]).map(o => o.p.name), kept = piles.filter((o, i) => o.skip && c[i]).map(o => o.p.name); week++;
  piles.forEach((o, i) => {
    o.skip = false; o.b.setAttribute('aria-pressed', false); if (!c[i]) return;
    const h = local(o.p, t), f = Math.min({ dubrovnik: 10, santiago: 6 }[o.p.film] || 7, Math.round(dark(h) * (o.p.toi || 1))), k = o.p.nguoc ? 12 - f : f + 1, r = Math.sin(week * 7.3 + i * 2.1), g = document.createElement('figure');
    g.style.cssText = `--r:${r * 9}deg;--dx:${Math.cos(week * 3.7 + i) * 7}%;--dy:${r * 4}%`;
    g.innerHTML = `<div><img src="anh/${o.p.film}-${String(k).padStart(2, '0')}.webp" width="900" height="900" alt="${o.p.city} at ${say(h)}"></div><figcaption><b>${say(h)}</b>Week ${week}</figcaption>`; o.pile.append(g);
    while (o.pile.children.length > 5) o.pile.firstChild.remove();
    o.sum += c[i]; o.n.textContent = `${o.sum} yawn${o.sum == 1 ? '' : 's'}`;
    if (!quiet && !still.matches) g.animate([{ transform: innerWidth < 700 ? `translate(var(--dx),-14%) rotate(${r * 14}deg) scale(1.08)` : `translate(${r * 60}%,-190%) rotate(${r * 50}deg)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translate(var(--dx),var(--dy))' }], { duration: 620, delay: i * 90, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
  });
  const hit = piles.filter((o, i) => c[i]), cs = c.filter(Boolean), same = hit.length > 1 && cs.every(x => x == cs[0]);
  const pay = same ? `${list(hit.map(o => o.p.name))} get ${yawns(cs[0])} each` : list(hit.map((o, i) => `${o.p.name} gets ${yawns(cs[i])}`)) || 'Nobody yawns', low = Math.min(...piles.map(o => o.sum)), who = piles.filter(o => o.sum == low).map(o => o.p.name);
  $('#tuan').textContent = `Week ${week}, ${say(t)} in Honolulu. ${pay}. ${kept.length ? `No hour lets everyone sleep, so ${list(kept)} got up anyway. ` : ''}${rest.length ? `${list(rest)} had the week off.` : kept.length ? '' : who.length == 1 ? `${who[0]} has the fewest so far.` : 'Close to even.'}`;
}
const reset = () => { week = 0; piles.forEach(o => { o.sum = 0; o.skip = false; o.pile.replaceChildren(); o.n.textContent = '0 yawns'; o.b.setAttribute('aria-pressed', false); }); };
$('#them').addEventListener('click', () => { hand = true; $('#tuan').setAttribute('aria-live', 'polite'); next(); });
$('#lai').addEventListener('click', () => { hand = false; reset(); next(); });
next(true); next(true); next(true);
seenBy($('#ban'), x => { running = x; }, { threshold: .4 });
setInterval(() => { if (running && !hand && !still.matches && !document.hidden && week < 12) next(); }, 1900);

/* ---- Một ngày cắt lát ---- */
const cv = $('#cat'), g = cv.getContext('2d'), pick = $('#gio'), zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const YOU = { name: 'You', city: zone.split('/').pop().replaceAll('_', ' '), off: offset(zone) - base }, rows = [...TEAM, YOU];
const wide = Array(24).fill(1); let W = 0, H = 0, D = 1, want = 6, raf = 0, inView = false, touched = -1e9;
const tags = rows.map(p => { const d = document.createElement('div'); d.innerHTML = `<p>${p.name}, ${p.city}</p><b></b>`; $('#ten').append(d); return d; });
/* Trời ở chỗ người xem: màu lấy theo giờ, từ đêm qua bình minh tới trưa */
const SKY = [[0, '#060d20', '#0c1a38'], [5, '#0d1a3c', '#3a3560'], [6.5, '#4b5f96', '#f0a07c'], [8, '#6fa6d8', '#d6e4ea'], [12, '#3f8fd6', '#b9dcf0'], [16.5, '#5b9bd2', '#ecd9b4'], [18.5, '#44508c', '#f58a5c'], [20, '#1a2450', '#5b3f66'], [22, '#080f26', '#101d3e'], [24, '#060d20', '#0c1a38']];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => `rgb(${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k)).join()})`;
const tint = h => { let i = 0; while (SKY[i + 1][0] < h) i++; const a = SKY[i], b = SKY[i + 1], k = (h - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
function draw() {
  const sum = wide.reduce((a, b) => a + b), rh = H / rows.length; let x = 0; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = '#0a1322'; g.fillRect(0, 0, W, H);
  for (let t = 0; t < 24; t++) {
    const w = wide[t] / sum * W;
    rows.forEach((p, r) => {
      const h = local(p, t + .5), y = r * rh, hh = rh - 4, ww = w - (w > 26 ? 2 : 1); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (p == YOU) { const [a, b] = tint(h), q = g.createLinearGradient(0, y, 0, y + hh); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, ww, hh); return; }
      if (!p.dai?.ok) return;
      const f = clamp(Math.round(dark(h) * (p.toi || 1)), 0, 11), k = p.nguoc ? 11 - f : f, sc = Math.max(W / 1680, hh / 240), sw = ww / sc, sh = hh / sc;
      g.drawImage(p.dai, (1680 - W / sc) / 2 + x / sc, k * 240 + (240 - sh) / 2, sw, sh, x, y, ww, hh);
      if (f < 3) { g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .45; g.fillStyle = '#e4f3ff'; g.fillRect(x, y, ww, hh); }
      else if (f > 6 && p.dem) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = p.dem * (f - 5) / 6; g.fillStyle = '#101c3a'; g.fillRect(x, y, ww, hh); }
    });
    if (t == want) tags.forEach(d => { const b = d.lastChild; b.style.transform = `translateX(${clamp(x + w / 2 - b.offsetWidth / 2, 6, W - b.offsetWidth - 6)}px)`; });
    x += w;
  }
}
function step() {
  raf = 0; let move = false; wide.forEach((v, i) => { const to = i == want ? 5 : Math.abs(i - want) == 1 ? 1.5 : 1, d = to - v; if (Math.abs(d) > .01) { wide[i] = still.matches ? to : v + d * .16; move = true; } else wide[i] = to; });
  draw(); if (move) raf = requestAnimationFrame(step);
}
const go = () => { if (!raf) raf = requestAnimationFrame(step); };
function hour(t) {
  want = t; pick.value = t; const c = rows.map(p => cost(Math.floor(local(p, t)))), all = c.reduce((a, b) => a + b);
  rows.forEach((p, i) => { tags[i].lastChild.textContent = say(local(p, t)); tags[i].classList.toggle('ngu', c[i] > 0); });
  const s = say(t) + ' in Honolulu', you = say(local(YOU, t)); pick.setAttribute('aria-valuetext', `${s}, ${you} for you`);
  $('#gia').textContent = `${s} is ${you} for you. ${all ? `With you on the team, that hour costs ${yawns(all)}` : 'With you on the team, that hour costs nothing'}. ${!all ? 'Take it.' : !c[4] ? 'None of them would be yours.' : `${c[4] == all ? 'All' : c[4] * 2 > all ? 'Most' : c[4] * 2 == all ? 'Half' : 'Some'} of them would be yours.`}`;
  go();
}
const fit = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio); cv.width = W * D; cv.height = H * D; draw(); };
new ResizeObserver(fit).observe(cv);
const at = e => { const r = cv.getBoundingClientRect(), sum = wide.reduce((a, b) => a + b); let x = (e.clientX - r.left) / r.width * sum, i = 0; while (i < 23 && x > wide[i]) x -= wide[i++]; return i; };
pick.addEventListener('input', () => { touched = performance.now(); hour(+pick.value); });
for (const k of ['pointermove', 'pointerdown', 'click']) pick.addEventListener(k, e => { if (e.type == 'click' && !e.detail) return; touched = performance.now(); const i = at(e); if (i != want || +pick.value != want) hour(i); });
hour(6); let loaded = false, tour = 0;
seenBy($('#dai'), x => { inView = x; if (x && !loaded) { loaded = true; TEAM.forEach(p => { const im = p.dai = new Image(); im.onload = () => { im.ok = true; go(); }; im.src = `anh/dai-${p.film}.webp`; }); } }, { rootMargin: '400px' });
setInterval(() => { if (inView && !still.matches && !document.hidden && performance.now() - touched > 6000 && tour++ < 24) hour((want + 1) % 24); }, 1500);

/* ---- Link mời ---- */
$('#chep').addEventListener('click', async () => { try { await navigator.clipboard.writeText('noonish.example/t/harbor'); $('#chep').textContent = 'Copied. It’s only an example link.'; } catch { $('#chep').textContent = 'Select the link to copy it'; } setTimeout(() => $('#chep').textContent = 'Copy', 3200); });

/* ---- Thành phố đang gần giữa trưa nhất lúc này ---- */
const NOON = { Auckland: 'Pacific/Auckland', Sydney: 'Australia/Sydney', Tokyo: 'Asia/Tokyo', Perth: 'Australia/Perth', Bangkok: 'Asia/Bangkok', Dhaka: 'Asia/Dhaka', Karachi: 'Asia/Karachi', Dubai: 'Asia/Dubai', Nairobi: 'Africa/Nairobi', Cairo: 'Africa/Cairo', Lagos: 'Africa/Lagos', Accra: 'Africa/Accra', Praia: 'Atlantic/Cape_Verde', Nuuk: 'America/Nuuk', Recife: 'America/Recife', Halifax: 'America/Halifax', Lima: 'America/Lima', Chicago: 'America/Chicago', Denver: 'America/Denver', Seattle: 'America/Los_Angeles', Anchorage: 'America/Anchorage', Honolulu: 'Pacific/Honolulu', 'Pago Pago': 'Pacific/Pago_Pago', Mumbai: 'Asia/Kolkata', Noumea: 'Pacific/Noumea' };
const noon = () => { const u = Date.now() / 36e5; let best = 99, who = ''; for (const [c, z] of Object.entries(NOON)) { const d = Math.abs(wrap(u + offset(z)) - 12.2); if (d < best) { best = d; who = c; } } $('#trua').textContent = who; };
noon(); setInterval(noon, 60000);
const film = $('#phim'); let on = false, stop = false;
const play = () => { const b = $('#dung'); b.hidden = still.matches; b.textContent = stop ? 'Play video' : 'Pause video'; if (on && !stop && !still.matches && !document.hidden) { if (!film.src) film.src = innerWidth <= 500 && film.dataset.nho || film.dataset.src; film.play().catch(() => { }); } else film.pause(); };
$('#dung').addEventListener('click', () => { stop = !stop; play(); }); seenBy(film, x => { on = x; play(); }); still.addEventListener('change', play); document.addEventListener('visibilitychange', play); play();
