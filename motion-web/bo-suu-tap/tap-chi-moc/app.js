/* Mọc: chữ co giãn theo trục wdth/wght và hạt (dấu nặng) đi theo cuộn. Không dùng thư viện ngoài. */
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, out = t => 1 - Math.pow(1 - clamp(t), 3);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAP = .711, BASE = .3418; // Roboto Flex: chiều cao chữ hoa, độ lệch chân chữ so với tâm dòng

/* ---------- Bảng bề rộng: đo một lần, sau đó tính trục wdth cho bề rộng bất kỳ ---------- */
const WD = [25, 40, 60, 80, 100, 125, 151], WG = [100, 400, 700, 1000], table = new Map();
const probe = document.createElement('span');
probe.setAttribute('aria-hidden', 'true');
probe.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:pre;font:200px Flex;line-height:1;contain:layout';
function widths(text) {
  if (!table.has(text)) {
    probe.textContent = text; document.body.append(probe);
    table.set(text, WG.map(g => WD.map(d => { probe.style.fontVariationSettings = `"wdth" ${d},"wght" ${g}`; return probe.getBoundingClientRect().width / 200; })));
    probe.remove();
  }
  return table.get(text);
}
function row(text, wght) {
  const t = widths(text); let k = 0; while (k < WG.length - 2 && wght > WG[k + 1]) k++;
  const f = clamp((wght - WG[k]) / (WG[k + 1] - WG[k]));
  return t[k].map((v, i) => lerp(v, t[k + 1][i], f));
}
/* target tính theo em; trả về trục wdth và phần dư phải bù bằng scaleX */
function fit(text, target, wght) {
  const r = row(text, wght); let k = 0; while (k < r.length - 2 && target > r[k + 1]) k++;
  const f = clamp((target - r[k]) / (r[k + 1] - r[k])), got = lerp(r[k], r[k + 1], f);
  return { wdth: lerp(WD[k], WD[k + 1], f), sx: target / got };
}
const axes = (d, g) => `"wdth" ${d.toFixed(1)},"wght" ${g.toFixed(0)}`;

/* ---------- Bìa ---------- */
const cover = $('.cover'), mast = $('#masthead');
const cells = $$('.cell', mast).map(el => ({ el, c: el.dataset.c, span: $('span', el), w: 0, share: 1 }));
const rest = [.5, 1.25, .34, 1.05, .42], open = [.02, 1.7, .01, 1.45, .02], shut = [1, 0, 1, 0, 1];
let vw = 1, vh = 1, gut = 20, mw = 1, mh = 1, tall = false, pointer = null, intro = still ? 1 : 0;
function layoutCover(time, dt, snap) {
  const p = clamp(scrollY / Math.max(1, cover.offsetHeight - vh)), s = smooth(p * 1.05);
  const gap = Math.max(8, gut * .6), rows = tall ? [[0, 1], [3, 2], [4]] : [[0, 1, 2, 3, 4]];
  const rh = (mh - gap * (rows.length - 1)) / rows.length;
  rows.forEach((ids, ri) => {
    const free0 = mw - gap * (ids.length - 1);
    const fs = rh / CAP, g = lerp(tall ? 760 : 620, 260, s);
    const mins = ids.map(i => cells[i].c ? row(cells[i].c, g)[0] * fs : 0), sum = mins.reduce((a, b) => a + b, 0);
    const squeeze = Math.min(1, free0 * (tall ? .84 : .74) / sum), extra = free0 - sum * squeeze;
    let x = 0;
    const sh = ids.map((i, n) => {
      let v = lerp(lerp(shut[i], rest[i], out(intro)), open[i], s);
      if (!still) v *= 1 + .16 * Math.sin(time * .75 + i * 1.9) * (1 - s);
      if (pointer && !tall) { const d = (pointer.x - gut - (cells[i].x || 0) - cells[i].w / 2) / (mw * .17); v += 1.5 * Math.exp(-d * d) * (1 - s * .6) * pointer.on; }
      cells[i].share = snap ? v : lerp(cells[i].share, v, 1 - Math.exp(-dt * 7)); return cells[i].share;
    });
    const total = sh.reduce((a, b) => a + b, 0) || 1;
    ids.forEach((i, n) => {
      const c = cells[i], w = mins[n] * squeeze + extra * sh[n] / total;
      c.x = x; c.w = w; c.el.style.cssText = `width:${w.toFixed(1)}px;height:${rh}px;transform:translate(${x.toFixed(1)}px,${ri * (rh + gap)}px)`;
      if (c.c) {
        const f = fit(c.c, w / fs, g);
        c.span.style.cssText = `font-size:${fs}px;font-variation-settings:${axes(f.wdth, g)};transform:translateY(${.0138 * fs}px) scaleX(${f.sx.toFixed(4)})`;
        const spot = $('.spot', c.el);
        if (spot) { const r = tall ? Math.min(gap * 1.1 + 12, 21) : Math.min(46, fs * .058); spot.r = r; spot.style.cssText = `left:${w / 2}px;top:${rh + (tall ? 0 : r * 1.32)}px;--d:${r * 2}px`; }
      }
      x += w + gap;
    });
  });
}
if (!tall) cover.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') pointer = { x: e.clientX, on: 1 }; }, { passive: true });
cover.addEventListener('pointerleave', () => { pointer = null; });

/* ---------- Dòng chữ khớp bề ngang ---------- */
const lines = $$('.line').map(el => ({ el, span: $('span', el), text: $('span', el).textContent, spot: $('.spot', el) }));
const endWord = { el: $('#end-word'), span: $('#end-word span'), text: 'moc lại', spot: $('#end-word .spot') };
let lineFs = 100;
function sizeLines() {
  const W = vw - gut * 2;
  lineFs = Math.min(...lines.map(l => W / row(l.text, 1000)[2]));
  lines.forEach(l => { l.span.style.fontSize = lineFs + 'px'; l.el.style.setProperty('--lh', lineFs * 1.0 + 'px'); });
  const fs = W / row(endWord.text, 900)[4]; endWord.fs = fs; endWord.span.style.fontSize = fs + 'px';
  setLine(endWord, fs, 900);
}
function setLine(l, fs, g) {
  const f = fit(l.text, (vw - gut * 2) / fs, g);
  l.span.style.fontVariationSettings = axes(f.wdth, g); l.span.style.transform = `scaleX(${f.sx.toFixed(4)})`;
  if (l.spot) { l.spot.r = fs * .082; l.spot.style.setProperty('--d', l.spot.r * 2 + 'px'); }
}
function drawLines() {
  lines.forEach(l => {
    const b = l.el.getBoundingClientRect(); if (!still && (b.bottom < -80 || b.top > vh + 80)) return;
    const d = (b.top + b.height / 2 - vh * .52) / (vh * .3), g = still ? 700 : 170 + 830 * Math.exp(-d * d);
    if (Math.abs(g - (l.g || 0)) > 1.5) { l.g = g; setLine(l, lineFs, g); }
  });
}

/* ---------- Bốn dáng ---------- */
const forms = $('.forms'), plates = $$('.plate'), wordBox = $('#forms-word'), navBtns = $$('.forms-nav button');
const words = plates.map(p => { const s = document.createElement('span'); s.textContent = p.dataset.word; wordBox.append(s); return { s, t: p.dataset.word }; });
const START = [0, .26, .5, .74], GROW = .15;
let formsP = -1;
function drawForms() {
  const b = forms.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) return;
  const p = clamp(-b.top / Math.max(1, b.height - vh)); if (Math.abs(p - formsP) < 1e-5) return; formsP = p;
  const diag = Math.hypot(vw / 2, vh * .56) + 4, W = vw - gut * 2, box = wordBox.clientHeight; let cur = 0;
  plates.forEach((pl, k) => {
    const u = clamp((p - START[k]) / GROW), r = k || p > 0 ? diag * Math.pow(smooth(u), 1.35) : 0, next = clamp((p - (START[k + 1] ?? 2)) / GROW);
    pl.style.clipPath = u >= 1 ? 'none' : `circle(${r.toFixed(1)}px at 50% 46%)`;
    pl.style.visibility = u <= 0 || next >= 1 ? 'hidden' : '';
    if (u > 0 && next < 1) $('img', pl).style.transform = `scale(${(1.34 - .3 * out(u) + .05 * clamp((p - START[k]) / .3)).toFixed(4)})`;
    if (u > .4) cur = k; $('p', pl).style.opacity = still ? 1 : (smooth((u - .55) / .3) * (1 - smooth(next / .16))).toFixed(3);
    const w = words[k], a = clamp((p - START[k] - .09) / .05), z = clamp((p - (START[k + 1] ?? 2) - .045) / .045), g = 900;
    w.s.style.opacity = a * (1 - z) > 0 ? 1 : 0; if (a <= 0 || z >= 1) return;
    const fs = Math.min(box / 1.14, W / row(w.t, g)[3]), max = Math.min(W / fs, row(w.t, g)[6]), min = row(w.t, g)[0];
    const f = fit(w.t, lerp(min, max, out((p - START[k] - .09) / .15)), g);
    w.s.style.fontSize = fs + 'px'; w.s.style.fontVariationSettings = axes(f.wdth, g);
    w.s.style.transform = `translateY(${((1 - out(a)) * 110 + smooth(z) * 110 ).toFixed(1)}%) scaleX(${f.sx.toFixed(4)})`;
  });
  $('.forms-nav').classList.toggle('off', p <= .03);
  navBtns.forEach((n, k) => n.setAttribute('aria-current', String(k === cur)));
}
navBtns.forEach((n, k) => n.addEventListener('click', () => {
  const top = forms.getBoundingClientRect().top + scrollY;
  scrollTo({ top: top + (START[k] + GROW + .06) * (forms.offsetHeight - vh), behavior: still ? 'auto' : 'smooth' });
}));

/* ---------- Hạt ---------- */
const seed = $('#seed'), spot = n => $(`[data-anchor=${n}]`);
const A = Object.fromEntries(['cover', 'verse', 'in', 'out', 'essay', 'end'].map(n => [n, spot(n)]));
let T = {};
function timeline() {
  const abs = e => e.getBoundingClientRect().top + scrollY, max = document.documentElement.scrollHeight - vh, ft = abs(forms), fe = ft + forms.offsetHeight - vh;
  const v = abs(A.verse) - vh * .5, es = abs(A.essay) - vh * .5;
  T = { cover: [0, vh * .22], verse: [v, v + vh * .22], in: [ft, ft], out: [fe, fe + vh * .12], essay: [es, es + vh * .55], end: [Math.min(max, abs(A.end) - vh * .62), 1e9] };
  A.in.r = 34; A.out.r = Math.min(vw, vh) * .035; A.essay.r = parseFloat(getComputedStyle($('.essay h2')).fontSize) * .078;
}
const at = n => { const b = A[n].getBoundingClientRect(); return { x: b.left, y: b.top, r: A[n].r || 20 }; };
let last = { x: 0, y: 0 };
function drawSeed() {
  const y = scrollY; let s, hide = false, glued = true;
  const names = ['cover', 'verse', 'in', 'out', 'essay', 'end'];
  let k = 0; while (k < 5 && y >= T[names[k + 1]][0]) k++;
  const a = names[k], b = names[k + 1], u = b ? clamp((y - T[a][1]) / Math.max(1, T[b][0] - T[a][1])) : 0;
  if (a === 'in') { // hạt nở thành tấm ảnh đầu, rồi rơi ra khỏi lòng ống ở tấm cuối
    const p = clamp((y - T.in[0]) / Math.max(1, T.out[0] - T.in[0]));
    if (p < .05) { s = at('in'); s.r = lerp(34, 60, p / .05); hide = p > .035; }
    else { s = at('out'); s.r *= out((p - .93) / .06); hide = p < .93; }
  } else if (u <= 0) s = at(a);
  else {
    glued = false; const f = at(a), t = at(b);
    if (a === 'essay') { // đi dọc mép phải như thước đo, nhường chỗ cho nội dung
      const q = smooth(u / .16), w = smooth((u - .86) / .14), rail = { x: vw - (tall ? 5 : 11), y: lerp(vh * .16, vh * .84, u), r: 0 };
      const m = { x: lerp(f.x, rail.x, q), y: lerp(f.y, rail.y, q), r: lerp(f.r, rail.r, q) };
      s = { x: lerp(m.x, t.x, w), y: lerp(m.y, t.y, w), r: lerp(m.r, t.r, w) };
    } else { const e = u * u * (2.2 - 1.2 * u); s = { x: lerp(f.x, t.x, smooth(u)), y: lerp(f.y, t.y, a === 'out' ? smooth(u) : e), r: lerp(f.r, t.r, smooth(u)) }; }
  }
  const vx = s.x - last.x, vy = s.y - last.y, sp = glued ? 0 : clamp(Math.hypot(vx, vy) / 140, 0, .38); last = s;
  const ang = Math.atan2(vy, vx);
  seed.style.opacity = hide ? 0 : 1;
  seed.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) rotate(${ang.toFixed(3)}rad) scale(${(s.r / 50 * (1 + sp)).toFixed(4)},${(s.r / 50 * (1 - sp * .6)).toFixed(4)}) rotate(${(-ang).toFixed(3)}rad)`;
}

/* ---------- Kính lúp ---------- */
const loupe = $('#loupe'), lImg = $('img', loupe), lens = $('.lens', loupe), zoom = $('#zoom'); let lp = { x: .42, y: .3 };
lImg.tabIndex = 0; lImg.setAttribute('aria-describedby', 'zoom');
function drawLens() {
  const w = lImg.clientWidth, h = lImg.clientHeight, z = +zoom.value, d = lens.offsetWidth; if (!w) return;
  lens.style.transform = `translate(${lp.x * w - d / 2}px,${lp.y * h - d / 2}px)`;
  lens.style.backgroundImage = `url("${lImg.src}")`; lens.style.backgroundSize = `${w * z}px ${h * z}px`;
  lens.style.backgroundPosition = `${d / 2 - 3 - lp.x * w * z}px ${d / 2 - 3 - lp.y * h * z}px`;
  $('#zoom-out').textContent = z.toLocaleString('vi') + '×';
}
const aim = e => { const b = lImg.getBoundingClientRect(); lp = { x: clamp((e.clientX - b.left) / b.width), y: clamp((e.clientY - b.top) / b.height) }; drawLens(); };
lImg.addEventListener('pointermove', aim); lImg.addEventListener('pointerdown', aim); zoom.addEventListener('input', drawLens);
lImg.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); lp = { x: clamp(lp.x + d[0] * .03), y: clamp(lp.y + d[1] * .03) }; drawLens(); });
lImg.addEventListener('load', drawLens);

/* ---------- Dải mục lục ---------- */
const strips = $$('.strip'), pick = s => strips.forEach(x => x.setAttribute('aria-expanded', String(x === s)));
strips.forEach(s => { s.addEventListener('click', () => pick(s)); s.addEventListener('focus', () => { if (s.matches(':focus-visible')) pick(s); }); s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(s); }); });

/* ---------- Bìa riêng ---------- */
const sheet = $('#sheet'), sName = $('#sheet-name'), sImg = $('#sheet-img'), own = $('#own-name'), form = $('#own-form'); let spec = {};
function drawSheet() {
  const text = own.value.trim() || 'Mọc', W = sName.clientWidth, H = sheet.clientHeight, g = 900;
  if (!W) return;
  /* Tên dài thì ngắt đôi ở khoảng trắng gần giữa; chữ hoa có dấu cần thêm chỗ phía trên */
  const cuts = [...text.matchAll(/\s+/g)].map(m => m.index).sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2));
  const parts = text.length > 9 && cuts.length ? [text.slice(0, cuts[0]), text.slice(cuts[0]).trim()] : [text], crown = t => /\p{Lu}[\u0300\u0301\u0302\u0303\u0306\u0309]/u.test(t.normalize('NFD')) ? .2 : /[\u0301\u0300\u0309\u0303]/.test(t.normalize('NFD')) ? .04 : 0;
  let y = H * .035; spec = { text, g, lines: [] }; sName.replaceChildren();
  parts.forEach(t => {
    const r = row(t, g), fs = Math.min(H * (parts.length > 1 ? .2 : .32), W / r[0]), f = fit(t, Math.min(W / fs, r[6]), g), s = document.createElement('span'); y += crown(t) * fs;
    s.textContent = t; s.style.cssText = `font-size:${fs}px;font-variation-settings:${axes(f.wdth, g)};transform:translateY(${y}px) scaleX(${f.sx})`; sName.append(s);
    spec.lines.push({ t, fs: fs / W, y: y / H, wdth: f.wdth, sx: f.sx }); y += fs * .98;
  });
  const ink = form.ink.value; sheet.style.setProperty('--sheet', ink); sImg.src = `anh/ban-${form.pl.value}.webp`;
  sheet.setAttribute('aria-label', 'Bìa xem thử mang tên ' + text);
}
form.addEventListener('input', drawSheet);
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
form.addEventListener('submit', async e => {
  e.preventDefault(); drawSheet(); const note = $('#own-note'); note.textContent = 'Đang dựng ảnh…';
  try {
    const W = 1200, H = Math.round(W / .76), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = form.ink.value; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'multiply';
    const im = await load(sImg.src), k = Math.min(W / im.naturalWidth, H * .78 / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k; x.drawImage(im, (W - iw) / 2, H - ih, iw, ih); x.globalCompositeOperation = 'source-over';
    const bytes = new Uint8Array(await (await fetch('roboto-flex.woff2')).arrayBuffer()); let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
    const iW = W * .92;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><style>@font-face{font-family:F;src:url(data:font/woff2;base64,${btoa(bin)});font-weight:100 1000;font-stretch:25% 151%}text{font-family:F}</style>${spec.lines.map(l => `<g transform="translate(${W * .04} ${l.y * H + l.fs * iW * (.5 + BASE)}) scale(${l.sx} 1)"><text style="font-size:${l.fs * iW}px;font-variation-settings:'wdth' ${l.wdth},'wght' ${spec.g}">${esc(l.t)}</text></g>`).join('')}<g style="font-variation-settings:'wght' 600"><text x="${W * .04}" y="${H * .97}" font-size="28">Mọc · Số 04</text><text x="${W * .96}" y="${H * .97}" font-size="28" text-anchor="end">Bản riêng</text></g></svg>`;
    x.drawImage(await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), 0, 0);
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bia-moc.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    note.textContent = 'Đã tải bìa mang tên ' + spec.text + '.';
  } catch { note.textContent = 'Trình duyệt này chưa tạo được ảnh. Bạn chụp màn hình phần bìa nhé.'; }
});

/* Thanh trên đổi màu theo nền ngay dưới nó */
let yBar = 0;
const bar = $('.bar'), ownBox = $('.own'), zones = [$('.forms'), $('.strips')];
function tintBar() {
  if (Math.abs(scrollY - yBar) > 6) { bar.classList.toggle('away', scrollY > yBar && scrollY > vh * .4); yBar = scrollY; }
  { const b = ownBox.getBoundingClientRect(); bar.classList.toggle('solid', b.top < 40 && b.bottom > 30); }
  bar.classList.toggle('on-dark', zones.some((z, i) => { const b = z.getBoundingClientRect(), top = i ? 24 : -vh * .3; return b.top < top && b.bottom > 24; }) && !(formsP > START[1] + .1 && formsP < START[2] + .1 && zones[0].getBoundingClientRect().bottom > vh)); }

/* ---------- Vòng vẽ ---------- */
function measure() {
  vw = document.documentElement.clientWidth; vh = $('.cover-pin').offsetHeight; gut = parseFloat(getComputedStyle(cover.querySelector('.cover-foot')).left) || 20;
  mw = mast.clientWidth; mh = mast.clientHeight; tall = vw / vh < .9; formsP = -1; lines.forEach(l => l.g = 0);
  sizeLines(); layoutCover(0, 1, true); drawLines(); drawForms(); timeline(); drawLens(); drawSheet(); if (!still) drawSeed();
}
let t0 = 0, y0 = -1;
function frame(t) {
  const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t;
  if (intro < 1) intro = Math.min(1, intro + dt / 1.5);
  if (scrollY < cover.offsetHeight) layoutCover(t / 1000, dt);
  if (scrollY !== y0 || scrollY < cover.offsetHeight) { y0 = scrollY; drawLines(); drawForms(); drawSeed(); tintBar(); }
  requestAnimationFrame(frame);
}
await Promise.all([document.fonts.load('900 100px Flex', 'Mọc'), document.fonts.ready]);
measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure);
if (!still) requestAnimationFrame(frame);
