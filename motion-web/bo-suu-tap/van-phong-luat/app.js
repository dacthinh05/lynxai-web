/* Bút Đỏ: một cây bút, một hàng đợi. Mỗi điều khoản là chuỗi thao tác gạch, khoanh, chèn, ghi lề. Không dùng thư viện ngoài. */
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg';
const lerp = (a, b, t) => a + (b - a) * t, io = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, out = t => 1 - (1 - t) ** 3;
document.documentElement.classList.add('js');

/* ---------- Tách từ để dòng chữ có thể dạt ra nhường chỗ ---------- */
function split(el) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const f = document.createDocumentFragment();
    n.data.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(' '); else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = t; f.append(s); } });
    n.replaceWith(f);
  }
}
$$('.text,[data-note]').forEach(split);

/* ---------- Bút ---------- */
const pen = $('#pen'), at = { x: innerWidth + 60, y: innerHeight * .6, r: 56 };
const place = () => { pen.style.transform = `translate(${at.x}px,${at.y - pen.clientHeight / 2}px) rotate(${at.r}deg)`; };
let fast = false;                    // khối đang sửa đã trôi khỏi màn: làm nốt ngay, không bắt chờ
const tween = (ms, f) => new Promise(ok => {
  if (still || fast || document.hidden) { f(1); return ok(); }
  let t0; const step = t => { t0 ??= t; const k = fast ? 1 : Math.min(1, (t - t0) / ms); f(k); k < 1 ? requestAnimationFrame(step) : ok(); }; requestAnimationFrame(step);
});
async function go(x, y, ms) {
  if (still || fast) return; const a = { ...at }, d = Math.hypot(x - a.x, y - a.y); ms ??= Math.min(620, 130 + d * .55);
  await tween(ms, k => { const e = io(k), lift = Math.sin(Math.PI * k) * Math.min(46, d * .14); at.x = lerp(a.x, x, e); at.y = lerp(a.y, y, e) - lift; at.r = 56 + Math.sin(k * Math.PI) * 7; place(); });
}
const park = () => go(innerWidth + 80, innerHeight * .62, 620);

/* ---------- Nét tay ---------- */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, j = n => (rnd() - .5) * 2 * n;
const strike = r => { const y = r.y + r.h * .56, n = Math.max(2, Math.round(r.w / 130)); let d = `M${r.x - 5} ${y + j(3)}`; for (let i = 1; i <= n; i++) d += ` Q${r.x - 5 + (r.w + 12) * (i - .5) / n} ${y + j(r.h * .07)} ${r.x - 5 + (r.w + 12) * i / n} ${y - r.h * .02 * i / n + j(2.5)}`; return d; };
const slash = r => `M${r.x - r.w * .04} ${r.y + r.h * .8} C${r.x + r.w * .3} ${r.y + r.h * .62} ${r.x + r.w * .66} ${r.y + r.h * .36} ${r.x + r.w * 1.04} ${r.y + r.h * .16}`;
const ring = r => { const a = r.x - 14, b = r.x + r.w + 14, t = r.y + r.h * .02, m = r.y + r.h * .55, e = r.y + r.h * 1.0; return `M${a + r.w * .3} ${t + 4} C${a - 6} ${t - 2} ${a - 16} ${e + 2} ${a + r.w * .45} ${e + 3} S${b + 16} ${e - 4} ${b + 4} ${m - 6} S${a + r.w * .6} ${t - 9} ${a + r.w * .16} ${t + 9}`; };
const lineRects = (el, box) => { const rows = []; for (const w of $$('.wd', el)) { const q = w.getBoundingClientRect(); if (!q.width) continue; const l = rows.at(-1); if (l && Math.abs(l.y + box.top - q.top) < q.height * .5) l.w = q.right - box.left - l.x; else rows.push({ x: q.left - box.left, y: q.top - box.top, w: q.width, h: q.height }); } return rows; };
function inkOf(host) { let s = host.querySelector(':scope>.ink'); if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ink'); s.setAttribute('aria-hidden', 'true'); host.append(s); } return s; }
function addPath(svg, d, w) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke-width', w); svg.append(p); return p; }
async function draw(svg, d, w, ms) {
  const p = addPath(svg, d, w), L = p.getTotalLength(); if (still || fast) return p;
  p.style.strokeDasharray = L; p.style.strokeDashoffset = L; let o = svg.getBoundingClientRect(), q = p.getPointAtLength(0); await go(o.left + q.x, o.top + q.y);
  await tween(ms ?? Math.min(1100, 160 + L * .62), k => { const e = io(k); p.style.strokeDashoffset = L * (1 - e); o = svg.getBoundingClientRect(); q = p.getPointAtLength(L * e); at.x = o.left + q.x; at.y = o.top + q.y; at.r = 56 + Math.sin(k * 9) * 2; place(); });
  p.style.strokeDasharray = 'none'; return p;
}
async function write(words, pace = 1) {
  for (const w of words) {
    if (still || fast) { w.style.opacity = 1; w.style.clipPath = ''; continue; }
    let r = w.getBoundingClientRect(); await go(r.left, r.top + r.height * .6, 70);
    w.style.opacity = 1; const n = w.textContent.length;
    await tween((34 + n * 27) * pace, k => { r = w.getBoundingClientRect(); w.style.clipPath = `inset(-30% ${(1 - k) * 100}% -30% -10%)`; at.x = r.left + r.width * k; at.y = r.top + r.height * (.6 + .17 * Math.sin(k * n * 3.1)); at.r = 56 + Math.sin(k * n * 2) * 3; place(); });
    w.style.clipPath = '';
  }
}
/* Đổi bố cục rồi cho từng từ trượt từ chỗ cũ sang chỗ mới */
function flip(scope, change, ms = 520) {
  const ws = $$('.wd', scope), a = ws.map(w => w.getBoundingClientRect()); change(); if (still || fast) return Promise.resolve();
  return Promise.all(ws.map((w, i) => { const b = w.getBoundingClientRect(); if (!b.width) return; if (!a[i].width) return w.style.opacity === '0' ? undefined : w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms }).finished; const x = a[i].left - b.left, y = a[i].top - b.top; if (Math.abs(x) + Math.abs(y) < 1) return; if (Math.abs(y) > 6 && ms < 500) return w.animate([{ opacity: 0, transform: 'translateX(-.35em)' }, { opacity: 0, transform: 'translateX(-.35em)', offset: .35 }, { opacity: 1, transform: 'none' }], { duration: ms, easing: 'ease-out' }).finished; return w.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.8,.25,1)' }).finished; }));
}

/* ---------- Từng điều khoản ---------- */
const clauses = $$('[data-clause]'), weight = del => del.classList.contains('hard') ? Math.max(7, innerWidth * .0085) : del.classList.contains('slash') ? Math.max(7, innerWidth * .009) : Math.max(3, innerWidth * .0028);
const shape = del => del.classList.contains('slash') ? slash : strike;
function reserve(c) { const t = $('.text', c); if (!t) return; t.style.minHeight = ''; const live = c.classList.contains('live'); c.classList.remove('live'); const h = t.offsetHeight; if (live) c.classList.add('live'); t.style.minHeight = h + 'px'; }
for (const c of clauses) {
  c.classList.add('live'); $$('[data-note]', c).forEach(n => n.classList.add('wait'));
  if ($('ins', c)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'flip'; b.textContent = 'Xem bản sạch'; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { const on = !c.classList.contains('clean'); flip($('.text', c), () => c.classList.toggle('clean', on)); b.setAttribute('aria-pressed', on); if (!on) redraw(c); });
    $('.margin', c).append(b);
  }
}
async function edit(c) {
  const text = $('.text', c), svg = inkOf(c);
  if (text && !text.matches('.hand')) for (const el of $$('del,ins', text)) {
    if (el.tagName === 'DEL') {
      const box = c.getBoundingClientRect(), rows = lineRects(el, box);
      if (el.classList.contains('ring')) await draw(svg, ring(rows[0]), weight(el) * .9, 700);
      for (const r of rows) await draw(svg, shape(el)(r), weight(el), el.classList.contains('hard') ? 230 : undefined);
      el.classList.add('struck');
    } else {
      const ws = $$('.wd', el); ws.forEach(w => { w.style.opacity = 0; });
      flip(text, () => el.classList.add('on'), 380); await tween(190, () => {}); await write(ws, .5);
    }
  }
  for (const n of $$('[data-note]', c)) { n.classList.remove('wait'); const ws = $$('.wd', n); ws.forEach(w => { w.style.opacity = 0; }); await write(ws, .6); }
  c.classList.add('done-c');
}
function redraw(c) { if (!c.classList.contains('done-c') || c.classList.contains('clean')) return; const svg = inkOf(c); svg.replaceChildren(); seed = 7; const box = c.getBoundingClientRect(); for (const d of $$('.text del', c)) { const rows = lineRects(d, box); if (d.classList.contains('ring') && rows[0]) addPath(svg, ring(rows[0]), weight(d) * .9); rows.forEach(r => addPath(svg, shape(d)(r), weight(d))); } }

/* ---------- Hàng đợi: bút chỉ ở một chỗ một lúc ---------- */
const queue = []; let busy = null;
const near = el => { const r = ($('.body', el) || el).getBoundingClientRect(); return r.bottom > 70 && r.top < innerHeight + 40; };
async function run() {
  if (busy) return;
  while (queue.length) { queue.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1); busy = queue.shift(); fast = !near(busy.el); await busy.job(); fast = false; }
  busy = null; if (!still) await park();
}
addEventListener('scroll', () => { if (busy && !near(busy.el)) fast = true; }, { passive: true });
const solo = async n => { n.classList.remove('wait'); const ws = $$('.wd', n); ws.forEach(w => { w.style.opacity = 0; }); await write(ws, .85); };
$$('[data-solo]').forEach(n => n.classList.add('wait'));

/* ---------- Tiêu đề: "Ký rồi đọc." được đảo thành "Đọc rồi ký." ---------- */
const W = Object.fromEntries($$('.big .w').map(e => [e.dataset.w, e])), hero = $('.hero'), heroInk = $('#hero-ink'), heroNote = $('.hero-note');
const layer = (w, k) => { const a = $('.a', w), z = $('.z', w); a.style.opacity = k; z.style.opacity = 1 - k; };
function before() {              // độ dời để dựng lại thứ tự ban đầu từ bố cục cuối
  const tall = getComputedStyle(W.doc).display === 'block', x = e => e.offsetLeft, y = e => e.offsetTop, wz = e => $('.z', e).offsetWidth, gap = x(W.roi) - x(W.doc) - W.doc.offsetWidth;
  if (tall) return { ky: [0, y(W.doc) - y(W.ky)], roi: [0, 0], doc: [0, y(W.ky) - y(W.doc)], cham: [wz(W.doc) - W.ky.offsetWidth, 0] };
  const x0 = x(W.doc), r = x0 + wz(W.ky) + gap, d = r + W.roi.offsetWidth + gap;
  return { ky: [x0 - x(W.ky), 0], roi: [r - x(W.roi), 0], doc: [d - x0, 0], cham: [d + wz(W.doc) - x(W.cham), 0] };
}
const setHero = (o, k) => { const fs = parseFloat(getComputedStyle(W.doc).fontSize), tall = o.ky[1] !== 0, e = io(k), arc = Math.sin(Math.PI * e) * fs; for (const n in W) { const s = n === "ky" ? -.9 : n === "doc" ? .46 : 0; W[n].style.transform = `translate(${o[n][0] * (1 - e) - (tall ? Math.min(s * arc * 1.5, W[n].offsetLeft - 8) : 0)}px,${o[n][1] * (1 - e) + (tall ? 0 : s * arc)}px)`; } W.roi.style.opacity = (1 - .86 * Math.sin(Math.PI * e) ** .6).toFixed(3); const m = Math.min(1, Math.max(0, (k - .42) / .16)); layer(W.doc, m); layer(W.ky, m); };
const dotFix = () => { if (getComputedStyle(W.doc).display === 'block') { W.cham.style.left = W.ky.offsetLeft + W.ky.offsetWidth + 'px'; W.cham.style.top = W.ky.offsetTop + 'px'; } else W.cham.style.left = W.cham.style.top = ''; };
const local = e => { const b = hero.getBoundingClientRect(), r = e.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; };
function swapMark() {            // dấu đảo chữ của người biên tập: vòng trên chữ đầu, luồn xuống dưới chữ sau
  const a = local(W.ky), m = local(W.roi), c = local(W.doc), tall = c.y > a.y + 20;
  if (tall) { const L = Math.max(a.x + a.w, c.x + c.w) + 14, l = a.x - 8; return `M${l + 6} ${a.y + a.h * .16} C${a.x + a.w * .5} ${a.y - 4} ${L + 26} ${a.y + a.h * .1} ${L} ${a.y + a.h * .78} S${l - 4} ${m.y + m.h * .3} ${l + 4} ${m.y + m.h * .84} S${L * .7} ${c.y + c.h * 1.02} ${L + 6} ${c.y + c.h * .9}`; }
  const top = a.y + a.h * .1, bot = c.y + c.h * .93, gx = (a.x + $('.z', W.ky).offsetWidth + m.x) / 2;
  return `M${a.x - 6} ${a.y + a.h * .74} C${a.x - 26} ${top + 20} ${a.x + a.w * .3} ${top - 14} ${gx - 50} ${top + 6} S${gx - 26} ${bot - 30} ${gx + 90} ${bot} S${c.x + c.w * .55} ${bot + 16} ${c.x + c.w * 1.02} ${bot - 34}`;
}
function noteSpot() { const k = local(W.doc), r = local(W.roi), tall = r.y > k.y + 20; heroNote.style.left = (tall ? k.x + k.w * .52 : r.x + 10) + 'px'; heroNote.style.top = (tall ? r.y + r.h * .34 : r.y + r.h * 1.0) + 'px'; if (tall) heroNote.style.left = Math.min(r.x + r.w + 18, innerWidth - heroNote.offsetWidth - 14) + 'px'; }
const under = () => { const d = local(W.doc); return `M${d.x + d.w * .03} ${d.y + d.h * 1.1} C${d.x + d.w * .3} ${d.y + d.h * 1.055} ${d.x + d.w * .7} ${d.y + d.h * 1.06} ${d.x + d.w} ${d.y + d.h * 1.085}`; };
async function heroJob() {
  dotFix(); const o = before(); setHero(o, 0); heroNote.classList.add('wait'); document.documentElement.classList.add('ready');
  await tween(850, () => {});
  const p = await draw(heroInk, swapMark(), Math.max(4, innerWidth * .0042), 1050);
  await Promise.all([tween(1000, k => setHero(o, k)), tween(700, k => { p.style.opacity = 1 - k; })]); p.remove(); setHero(o, 1);
  if (innerWidth > 640) await draw(heroInk, under(), Math.max(4, innerWidth * .0045), 420); noteSpot(); await solo(heroNote); heroDone = true;
}
let heroDone = false;

/* ---------- Bản thu nhỏ, dấu chọn, phiếu hẹn ---------- */
$('#mini').innerHTML = '<h4>Hợp đồng<br>thuê mặt bằng</h4>' + clauses.map(c => `<h5>${$('h3', c).textContent}</h5><p class="${$('.text', c).matches('.hand') ? 'hand' : ''}">${$('.text', c).innerHTML.replace(/<\/?span[^>]*>/g, '')}</p>`).join('');
$$('.row').forEach(r => r.insertAdjacentHTML('beforeend', '<svg class="tick" viewBox="0 0 44 36" aria-hidden="true"><path pathLength="1" d="M4 19c4 4 7 8 10 13C20 20 28 10 41 3"/></svg><svg class="loop" viewBox="0 0 190 58" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M60 6C20 6 4 18 5 31c2 20 60 24 104 21 44-2 78-10 76-27C183 8 120 1 48 9"/></svg>'));
const picked = () => { const i = $('.rows input:checked'); $('#chon').textContent = i.value; $('#chon-phi').textContent = i.dataset.fee; }; $('.rows').addEventListener('change', picked); picked();
addEventListener('input', e => { if (e.target.closest('#form, .rows')) $('#xong').textContent = ''; });
const form = $('#form'), sig = $('#chu-ky'), sigT = $('span', sig);
const fitSig = () => { sigT.style.fontSize = ''; const w = sigT.scrollWidth; if (w > sig.clientWidth - 10) sigT.style.fontSize = parseFloat(getComputedStyle(sigT).fontSize) * (sig.clientWidth - 10) / w + 'px'; };
form.ten.addEventListener('input', () => { sigT.textContent = form.ten.value.trim().split(/\s+/).slice(-2).join(' '); fitSig(); });
const bad = (f, m) => { $('#loi-' + f.name).textContent = m; f.setAttribute('aria-invalid', !!m); return !!m; };
for (const f of [form.ten, form.sdt]) f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') bad(f, ''); });
form.addEventListener('submit', e => {
  e.preventDefault(); const n = form.ten, s = form.sdt, d = s.value.replace(/\D/g, '');
  const a = bad(n, n.value.trim() ? '' : 'Bạn chưa ghi tên.'), b = bad(s, d.length >= 9 && d.length <= 12 ? '' : 'Số điện thoại cần 9 đến 12 chữ số.');
  if (a || b) { $('#xong').textContent = ''; return (a ? n : s).focus(); }
  sig.classList.remove('write'); void sig.offsetWidth; sig.classList.add('write');
  $('#xong').textContent = `Đã ký phiếu: ${$('#chon').textContent}, ${$('#chon-phi').textContent}. Đây là trang mẫu nên phiếu chưa gửi đi đâu.`;
});

/* ---------- Khởi động ---------- */
await Promise.race([document.fonts.load('700 100px Brygada').then(() => document.fonts.load('30px Mynerve')).then(() => document.fonts.load('30px Brygada')), new Promise(r => setTimeout(r, 2500))]);
clauses.forEach(reserve);
queue.push({ el: hero, job: heroJob });
if (still) { clauses.forEach(edit); $$('[data-solo]').forEach(solo); $('.back').classList.add('in'); }
const see = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting || e.boundingClientRect.top < 0) { see.unobserve(e.target); const el = e.target; if (el.matches('.back')) { el.classList.add('in'); continue; } queue.push({ el, job: () => el.matches('[data-clause]') ? edit(el) : solo(el) }); } run(); }, { rootMargin: '0px 0px -34% 0px' });
if (!still) [...clauses, ...$$('[data-solo]'), $('.back')].forEach(n => see.observe(n));
run();
const pages = $$('[data-page]'), folio = $('#folio'); addEventListener('scroll', () => { let n = 1; for (const p of pages) if (p.getBoundingClientRect().top < innerHeight * .6) n = p.dataset.page; if (folio.textContent !== n) folio.textContent = n; }, { passive: true });
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clauses.forEach(c => { reserve(c); redraw(c); }); dotFix(); if (heroDone) { heroInk.replaceChildren(); if (innerWidth > 640) addPath(heroInk, under(), Math.max(4, innerWidth * .0045)); noteSpot(); } fitSig(); });
