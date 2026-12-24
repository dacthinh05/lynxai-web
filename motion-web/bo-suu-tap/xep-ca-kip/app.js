/* Ca Kíp: 28 mảnh giấy đổi qua bốn cách sắp theo cuộn, và bảng xếp ca tính thật. Không dùng thư viện ngoài. */
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], CA = [{ n: 'Sáng', t: '7–13', h: 6 }, { n: 'Chiều', t: '13–18', h: 5 }, { n: 'Tối', t: '18–23', h: 5 }];
const MEN = ['Mai', 'Hậu', 'Linh', 'Tuấn', 'Vy', 'Khoa'], RATE = 30000, vnd = n => n.toLocaleString('vi-VN');
const TILE = [['#fffdf6', '#17130a'], ['#ff7433', '#17130a'], ['#17130a', '#fffdf6']];

/* ================= Phần kể chuyện ================= */
const TALK = ['Mai em bận sáng ạ', 'Thứ 5 ai đổi ca với em?', 'Ủa em có ca hả chị', 'Tối nay mấy giờ vào?', 'Em xin nghỉ thứ 3', 'Ai giữ chìa khóa vậy', 'Cho em thêm ca tối nha', 'Tuần này em mấy ca?', 'Linh ơi đứng giùm chị', 'Em tới trễ 15 phút', 'Chủ nhật đông, cần 3 người', 'Ủa lịch mới đâu ạ', 'Em off chiều thứ 6', 'Chị ơi em nhầm ca', 'Ca chiều còn thiếu người', 'Để em hỏi Khoa', 'Em làm được sáng thứ 7', 'Lương tuần rồi mấy giờ?', 'Ok chị', 'Cho em đổi với Vy', 'Ai mở cửa mai?', 'Em bệnh rồi chị ơi', 'Chị chốt lịch chưa', 'Em xin về sớm', 'T4 em học tới 5 giờ', 'Hôm qua em làm thay Hậu', 'Nhóm mình ai rảnh?', 'Để chị xem lại đã'];
const PLAN = [[0, 0, 0], [0, 2, 0], [0, 3, 2], [0, 5, 0], [0, 6, 0], [1, 0, 2], [1, 1, 2], [1, 3, 1], [1, 4, 2], [1, 6, 2], [2, 0, 1], [2, 1, 0], [2, 3, 0], [2, 5, 1], [2, 6, 1], [3, 1, 1], [3, 2, 2], [3, 4, 1], [3, 5, 2], [4, 0, 0], [4, 2, 1], [4, 4, 0], [4, 6, 2], [5, 1, 0], [5, 2, 2], [5, 4, 2], [5, 5, 2], [5, 6, 1]];
const pin = $('#pin'), stage = $('#stage'), story = $('.story'), says = $$('.say');
const tiles = PLAN.map(([m, d, c], i) => {
  const el = document.createElement('div'); el.className = 'tile'; el.style.setProperty('--c', TILE[c][0]); el.style.setProperty('--t', TILE[c][1]);
  el.innerHTML = `<span class="m">${TALK[i]}</span><span class="s">${CA[c].n}<small>${CA[c].t}</small></span><span class="p"><i style="font-style:normal">${DAYS[d]} ${CA[c].n.toLowerCase()}</i><i style="font-style:normal">${vnd(CA[c].h * RATE)}</i></span>`;
  stage.append(el); const [a, b, e] = $$('span', el); const rnd = k => { const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
  return { el, a, b, e, m, d, c, i, rnd, L: [], dx: 0, dy: 0 };
});
const label = (t, big) => { const e = document.createElement('div'); e.className = 'lab' + (big ? ' big' : ''); e.textContent = t; stage.append(e); return e; };
const hours = MEN.map((_, m) => tiles.filter(t => t.m === m).reduce((a, t) => a + CA[t.c].h, 0));
const labs = { day: DAYS.map(d => label(d)), man: MEN.map(m => label(m, 1)), sum: hours.map(h => label(h + ' giờ', 1)), pay: hours.map(h => label(vnd(h * RATE) + ' đ', 1)) };
let vw, vh, gut, small, cur = -1, S = 0, drop = still ? 1 : 0, mouse = null;
function layout() {
  vw = document.documentElement.clientWidth; vh = pin.offsetHeight; gut = parseFloat(getComputedStyle(says[0]).left); small = vw < 760;
  const W = vw - gut * 2, top = small ? 208 : Math.min(vh * .33, 300), bot = vh - (small ? 26 : 34);
  /* 0. Đống tin nhắn dồn ở đáy màn */
  const hh = small ? 40 : vw < 1000 ? 48 : 62, base = vh - 14; let x = 0, row = 0; const order = [...tiles].sort((p, q) => p.rnd(1) - q.rnd(1)), step = vw < 1000 ? .012 : .045, lim = small ? vw + 14 : vw * 1.04, rowStep = small ? 34 : vw < 1000 ? 41 : 54;
  x = -20; order.forEach(t => { t.a.style.position = 'static'; const w = t.a.getBoundingClientRect().width + 26; t.a.style.position = ''; if (x + w * (small ? 1 : .7) > lim - row * vw * step) { row++; x = row * vw * step + t.rnd(3) * 40 - 30; } t.L[0] = { x: x - (small ? 6 : 0), y: base - hh - row * rowStep - t.rnd(4) * 14, w, h: hh, r: (t.rnd(5) - .5) * (small ? 13 : 17) }; x += w * (small ? .84 : .95); });
  /* Đống giấy chỉ được cao tới dưới nút: màn thấp thì ép các hàng sát lại, vẫn thiếu chỗ thì cho chìm bớt xuống mép dưới */
  const words = says[0].offsetTop + says[0].offsetHeight, limit = words + (small ? 24 : 34), high = Math.max(...tiles.map(t => base - hh - t.L[0].y)), room = Math.max(0, base - hh - limit), squeeze = Math.min(1, Math.max(.45, room / high)), sink = Math.max(0, high * squeeze - room);
  tiles.forEach(t => { t.L[0].y = base - hh - (base - hh - t.L[0].y) * squeeze + sink; t.L[0].min = limit; });
  /* 1. Lưới người × ngày */
  const nm = small ? 0 : W * .115, gap = small ? 3 : 7, cw = (W - nm) / 7, headH = small ? 24 : 34, rh = (bot - top - headH) / 6, th = small ? rh - 24 : rh - gap;
  tiles.forEach(t => { t.L[1] = { x: gut + nm + t.d * cw, y: top + headH + t.m * rh + (small ? 22 : 0), w: cw - gap, h: th, r: 0 }; });
  labs.day.forEach((l, d) => l.at = [[gut + nm + d * cw + 2, top]]);
  /* 2. Nối đầu nhau, dài theo giờ */
  const maxH = Math.max(...hours), sumW = small ? 72 : W * .12, unit = (W - nm - sumW) / maxH, r2 = (bot - top) / 6, off = {};
  tiles.forEach(t => { const o = off[t.m] || 0, w = CA[t.c].h * unit; t.L[2] = { x: gut + nm + o, y: top + t.m * r2 + (small ? 24 : 0), w: w - 3, h: small ? r2 - 32 : r2 - 10, r: 0 }; off[t.m] = o + w; });
  /* 3. Phiếu lương: mỗi người một cột */
  const cols = vw < 1000 ? 3 : 6, rowsN = 6 / cols, cg = small ? 10 : 22, cW = (W - cg * (cols - 1)) / cols, cH = (bot - top) / rowsN, line = small ? Math.min(30, (cH - 90) / 5 - 3) : Math.min(62, (cH - 130) / 5 - 3), cnt = {};
  tiles.forEach(t => { const k = cnt[t.m] = (cnt[t.m] ?? -1) + 1, c = t.m % cols, r = Math.floor(t.m / cols); t.L[3] = { x: gut + c * (cW + cg), y: top + r * cH + (small ? 34 : 58) + k * (line + 3), w: cW, h: line, r: 0 }; });
  labs.man.forEach((l, m) => l.at = [, [gut, small ? top + headH + m * rh - 3 : top + headH + m * rh + th / 2 - vw * .0155], [gut, small ? top + m * r2 - 2 : top + m * r2 + (r2 - 10) / 2 - vw * .0155], [gut + (m % cols) * (cW + cg), top + Math.floor(m / cols) * cH + (small ? 2 : 4)]]);
  labs.sum.forEach((l, m) => l.at = [gut + nm + hours[m] * unit + 10, small ? top + m * r2 + 24 + (r2 - 32) / 2 - 14 : top + m * r2 + (r2 - 10) / 2 - vw * .0155]);
  labs.pay.forEach((l, m) => l.at = [gut + (m % cols) * (cW + cg), top + Math.floor(m / cols) * cH + (small ? 40 : 72) + cnt[m] * (line + 3) + line]);
  cur = -1;
}
const put = (l, p, o) => { l.style.opacity = o; if (o > 0 && p) l.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; };
const back = t => { t = clamp(t); const c = 1.15; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
/* S chạy 0..3. Mỗi chặng dừng một nhịp rồi mới đổi */
function paint() {
  const k = Math.min(2, Math.floor(S)), u = S - k, f = i => clamp((u * 1.62 - i));
  tiles.forEach(t => {
    const lag = k === 0 ? (t.d * .045 + t.m * .02 + t.rnd(7) * .12) : k === 1 ? t.m * .05 + t.d * .025 : (5 - t.m) * .1 + t.d * .012, v = f(lag), e = k === 0 ? back(v) : smooth(v), g = smooth(v), A = t.L[k], B = t.L[k + 1];
    let x = lerp(A.x, B.x, e), y = lerp(A.y, B.y, e), w = lerp(A.w, B.w, g), h = lerp(A.h, B.h, g), r = lerp(A.r, B.r, e);
    if (k === 0) { y -= Math.sin(v * Math.PI) * vh * .1 * t.rnd(9); if (drop < 1) { const q = clamp(drop * 1.9 - t.rnd(2) * .55 - (vh - t.L[0].y) / vh * .5), b = 1 - Math.pow(1 - q, 3); y = lerp(-90 - t.rnd(8) * 260, y, b + Math.sin(q * Math.PI) * .035); r += (1 - b) * 50 * (t.rnd(6) - .5); } x += t.dx * (1 - g); y = drop < 1 ? y : Math.max(Math.min(y, A.min), y + t.dy * (1 - g)); }
    t.el.style.width = w.toFixed(1) + 'px'; t.el.style.height = h.toFixed(1) + 'px'; t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)`;
    const s = k + v; t.a.style.opacity = clamp(1 - (s - .3) * 6); t.b.style.opacity = clamp(Math.min((s - .44) * 7, (2.4 - s) * 4)); t.e.style.opacity = clamp((s - 2.55) * 4);
  });
  says[0].style.opacity = clamp(1 - (S - .02) * 6); const st = S < .24 ? 0 : Math.max(1, Math.round(S)); if (st !== cur) { cur = st; stage.dataset.s = st; says.forEach((s, i) => { const on = i === st; if (on && !still && s.className === 'say') s.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }); s.classList.toggle('on', on); }); }
  labs.day.forEach((l, i) => put(l, l.at[0], clamp(Math.min((S - .6) * 4 - i * .1, (1.25 - S) * 6))));
  labs.man.forEach((l, m) => { const q = Math.max(1, S), a = Math.min(2, Math.floor(q)), z = smooth(a === 2 || q > 2 ? f((5 - m) * .1) : q - a), A = l.at[a], B = l.at[a + 1]; put(l, [lerp(A[0], B[0], z), lerp(A[1], B[1], z)], clamp((S - .55) * 4 - m * .1)); });
  labs.sum.forEach((l, m) => put(l, l.at, clamp(Math.min((S - 1.72) * 5 - m * .08, (2.25 - S) * 6)))); labs.pay.forEach((l, m) => put(l, l.at, clamp((S - 2.72) * 5 - m * .08)));
}
function readS() { const b = story.getBoundingClientRect(), p = clamp(-b.top / Math.max(1, b.height - vh)) * 3.22, i = Math.min(3, Math.floor(p + .001)); return still ? Math.min(3, Math.round(p)) : Math.min(3, i + smooth((p - i - .2) / .8)); }
pin.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY - pin.getBoundingClientRect().top }; }, { passive: true }); pin.addEventListener('pointerleave', () => mouse = null);
let last = 0, prevY = 0; const bar = $('#bar'), phone = $('#phone');
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; const goal = readS(), b = story.getBoundingClientRect();
  if (b.bottom > 0) { let busy = Math.abs(goal - S) > .0004 || cur < 0; S = lerp(S, goal, 1 - Math.exp(-dt * 9)); if (!busy) S = goal; if (drop < 1) { drop = Math.min(1, drop + dt / 1.5); busy = true; }
    if (S < .6) tiles.forEach(q => { const c = q.L[0]; let gx = 0, gy = 0; if (mouse) { const dx = c.x + c.w / 2 - mouse.x, dy = c.y + c.h / 2 - mouse.y, d = Math.hypot(dx * .6, dy) || 1, z = Math.exp(-d * d / 9000); gx = dx / d * z * 60; gy = dy / d * z * 60 - z * 14; } if (Math.abs(gx - q.dx) + Math.abs(gy - q.dy) > .1) { q.dx = lerp(q.dx, gx, 1 - Math.exp(-dt * 9)); q.dy = lerp(q.dy, gy, 1 - Math.exp(-dt * 9)); busy = true; } });
    if (busy) paint(); }
  const pb = $('.staff').getBoundingClientRect(); if (pb.top < vh && pb.bottom > 0) phone.style.setProperty('--py', (clamp(pb.top / vh) * 34).toFixed(2) + '%');
  if (Math.abs(scrollY - prevY) > 6) { bar.classList.toggle('away', scrollY > vh * .3 && (scrollY > prevY || b.bottom < 70)); prevY = scrollY; }   // từ bảng xếp ca trở xuống thì ẩn hẳn, hiện ra là đè lên tên nhân viên
  requestAnimationFrame(frame);
}

/* ================= Bảng xếp ca ================= */
const NEED = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 2], [2, 1, 2], [2, 1, 1]], OFF = { 0: [1], 2: [4], 4: [5], 5: [3] }, CAP = 40; // OFF: người → ngày xin nghỉ
let plan = DAYS.map(() => CA.map(() => [])), held = null, day = 0, me = 0, swapping = null;
[[0, 0, 0], [0, 2, 3], [1, 1, 1], [2, 0, 5], [3, 2, 4], [5, 0, 2], [5, 2, 1], [6, 1, 0]].forEach(([d, c, m]) => plan[d][c].push(m));
const hoursOf = m => plan.reduce((a, d) => a + d.reduce((b, s, c) => b + (s.includes(m) ? CA[c].h : 0), 0), 0), missing = () => plan.reduce((a, d, i) => a + d.reduce((b, s, c) => b + Math.max(0, NEED[i][c] - s.length), 0), 0);
function why(m, d, c, from) { // trả về lý do không xếp được, hoặc rỗng
  const n = MEN[m], has = (a, b) => plan[a]?.[b]?.includes(m) && !(from && from[0] === a && from[1] === b);
  if (has(d, c)) return `${n} đã có trong ca này.`; if (plan[d][c].length >= NEED[d][c]) return `Ca ${CA[c].n.toLowerCase()} ${DAYS[d]} đủ người rồi.`;
  if (OFF[m]?.includes(d)) return `${n} đã xin nghỉ ${DAYS[d]}.`; if ((c === 0 && has(d, 2)) || (c === 2 && has(d, 0))) return `${n} không thể đứng cả sáng lẫn tối ${DAYS[d]}.`;
  if (c === 0 && has(d - 1, 2)) return `${n} đóng quán tối ${DAYS[d - 1]}, sáng ${DAYS[d]} cần nghỉ.`; if (c === 2 && has(d + 1, 0)) return `${n} mở cửa sáng ${DAYS[d + 1]}, tối ${DAYS[d]} cần nghỉ.`;
  if (hoursOf(m) - (from ? CA[from[1]].h : 0) + CA[c].h > CAP) return `${n} sẽ vượt ${CAP} giờ trong tuần.`; return '';
}
const tip = $('#say'); function say(t, bad) { tip.textContent = t; tip.classList.toggle('bad', !!bad); }
const grid = $('#grid'), crew = $('#crew'), daysEl = $('#days');
DAYS.forEach(d => { const e = document.createElement('div'); e.className = 'dn'; e.textContent = d; grid.append(e); });
CA.forEach((ca, c) => DAYS.forEach((dn, d) => { const e = document.createElement('div'); e.className = 'slot'; e.dataset.d = d; e.dataset.c = c; e.tabIndex = 0; e.setAttribute('role', 'button'); grid.append(e); }));
MEN.forEach((n, m) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mate'; b.dataset.m = m; crew.append(b); const w = document.createElement('button'); w.type = 'button'; w.textContent = n; w.addEventListener('click', () => { me = m; swapping = null; drawPhone(); }); $('#who').append(w); });
DAYS.forEach((n, d) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.addEventListener('click', () => { day = d; draw(); }); daysEl.append(b); });
const slots = $$('.slot'), mates = $$('.mate');
function draw() {
  mates.forEach((b, m) => { const h = hoursOf(m); b.innerHTML = `<b>${MEN[m]}</b><i>${h} giờ</i><small>${OFF[m] ? 'Xin nghỉ ' + OFF[m].map(d => DAYS[d]).join(', ') : ''}</small>`; b.style.setProperty('--h', h / CAP); b.setAttribute('aria-pressed', String(held?.m === m && !held.from)); });
  slots.forEach(e => { const d = +e.dataset.d, c = +e.dataset.c, lack = NEED[d][c] - plan[d][c].length; e.innerHTML = `<em><span>${CA[c].n}</span><span>${CA[c].t}</span></em>` + plan[d][c].map(m => `<button type="button" class="chip c${c}" data-m="${m}" aria-label="Bỏ ${MEN[m]} khỏi ca ${CA[c].n.toLowerCase()} ${DAYS[d]}">${MEN[m]}</button>`).join('') + '<span class="need"></span>'.repeat(Math.max(0, lack)); e.setAttribute('aria-label', `${DAYS[d]}, ca ${CA[c].n.toLowerCase()} ${CA[c].t}, ${lack > 0 ? 'thiếu ' + lack + ' người' : 'đủ người'}`); e.classList.toggle('cur', d === day); });
  $$('button', daysEl).forEach((b, d) => { b.setAttribute('aria-pressed', String(d === day)); const l = plan[d].some((s, c) => s.length < NEED[d][c]); b.classList.toggle('lack', l); b.setAttribute('aria-label', DAYS[d] + (l ? ', còn thiếu người' : ', đủ người')); });
  $('#copy-note').textContent = ''; const g = missing(), o = $('#gap'); o.textContent = g; o.classList.toggle('ok', !g); hint(); drawPhone();
}
function hint() { slots.forEach(e => { const bad = held && why(held.m, +e.dataset.d, +e.dataset.c, held.from); e.classList.toggle('can', !!held && !bad); e.classList.toggle('no', !!bad); e.classList.remove('over'); }); }
function place(m, d, c, from) {
  if (running) return false; const bad = why(m, d, c, from); if (bad) { say(bad, 1); return false; }
  if (from) plan[from[0]][from[1]] = plan[from[0]][from[1]].filter(x => x !== m); plan[d][c].push(m); held = null; draw(); const g = missing(); say(g ? `Đã xếp ${MEN[m]} vào ca ${CA[c].n.toLowerCase()} ${DAYS[d]}.` : 'Đủ người cả tuần. Kéo xuống để gửi lịch.');
  const chip = $(`.slot[data-d="${d}"][data-c="${c}"] .chip[data-m="${m}"]`); if (!still) chip?.animate([{ transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }); return true;
}
const take = (d, c, m) => { if (running) return; plan[d][c] = plan[d][c].filter(x => x !== m); held = null; draw(); say(`Đã bỏ ${MEN[m]} khỏi ca ${CA[c].n.toLowerCase()} ${DAYS[d]}.`); };
/* Kéo thả bằng con trỏ; bấm thường vẫn chạy cho cảm ứng và bàn phím */
const ghost = $('#ghost'); let drag = null, quiet = false;
function begin(e) {
  const chip = e.target.closest('.chip'), mate = e.target.closest('.mate'); if (running || e.button || !(chip || mate)) return; const s = chip?.closest('.slot');
  drag = { m: +(chip || mate).dataset.m, from: s ? [+s.dataset.d, +s.dataset.c] : null, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
}
$('.work').addEventListener('pointerdown', begin);
const under = (x, y) => document.elementFromPoint(x, y)?.closest('.slot,.days button');
addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return; if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.on = true; held = { m: drag.m, from: drag.from }; ghost.textContent = MEN[drag.m]; ghost.hidden = false; hint(); say(`Thả ${MEN[drag.m]} vào ô sáng màu.`); }
  const v = clamp((e.clientX - (drag.lx ?? e.clientX)) / 2, -9, 9); drag.lx = e.clientX; drag.r = lerp(drag.r || 0, v, .3); ghost.style.transform = `translate(${e.clientX + 6}px,${e.clientY - 22}px) rotate(${drag.r.toFixed(1)}deg)`;
  const o = under(e.clientX, e.clientY); slots.forEach(s => s.classList.toggle('over', s === o && s.classList.contains('can'))); if (o?.closest('.days')) { const d = $$('button', daysEl).indexOf(o); if (d !== day) { day = d; slots.forEach(s => s.classList.toggle('cur', +s.dataset.d === day)); $$('button', daysEl).forEach((b, i) => b.setAttribute('aria-pressed', String(i === day))); } }
});
const end = e => { if (!drag || drag.id !== e.pointerId) return; const g = drag; drag = null; if (!g.on) return; quiet = true; setTimeout(() => quiet = false, 40); ghost.hidden = true; const s = e.type === 'pointerup' ? under(e.clientX, e.clientY) : null; if (s?.classList.contains('slot')) { if (!place(g.m, +s.dataset.d, +s.dataset.c, g.from)) { held = null; hint(); } } else { held = null; draw(); say('Chưa xếp vào ô nào.'); } };
addEventListener('pointerup', end); addEventListener('pointercancel', end);
$('.work').addEventListener('click', e => {
  if (quiet) return; if (running) return say('Đang tự xếp, xong rồi bạn sửa nhé.'); const mate = e.target.closest('.mate'), chip = e.target.closest('.chip'), s = e.target.closest('.slot');
  if (mate) { const m = +mate.dataset.m; held = held?.m === m ? null : { m, from: null }; mates.forEach((b, i) => b.setAttribute('aria-pressed', String(held?.m === i))); hint(); say(held ? `Đang giữ ${MEN[m]}. Bấm ô sáng màu để xếp.` : 'Kéo tên vào ô. Hoặc bấm một tên rồi bấm ô muốn xếp.'); return; }
  if (!s) return; const d = +s.dataset.d, c = +s.dataset.c; if (held) return void place(held.m, d, c, held.from); if (chip) return take(d, c, +chip.dataset.m); say('Bấm một tên trước, rồi bấm vào ô này.');
});
grid.addEventListener('keydown', e => { const s = e.target; if (!s.classList.contains('slot')) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); return; } const i = slots.indexOf(s), n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (n && slots[i + n]?.offsetParent) { e.preventDefault(); slots[i + n].focus(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && held) { held = null; draw(); say('Đã bỏ chọn.'); } });
/* Tự xếp: thử có quay lui, ưu tiên ô ít người đứng được và người ít giờ. Đang xếp (running) thì khóa bảng, vì danh sách đã tính theo bảng cũ. */
function solve() {
  const open = []; plan.forEach((p, d) => p.forEach((s, c) => { for (let k = s.length; k < NEED[d][c]; k++) open.push([d, c]); })); const done = []; let steps = 0;
  const go = left => { if (!left.length) return true; if (++steps > 6000) return false; let best = null; for (const o of left) { const can = MEN.map((_, m) => m).filter(m => !why(m, ...o)); if (!best || can.length < best.can.length) best = { o, can }; if (!can.length) return false; } const rest = [...left]; rest.splice(rest.indexOf(best.o), 1); best.can.sort((a, b) => hoursOf(a) - hoursOf(b)); for (const m of best.can) { const [d, c] = best.o; plan[d][c].push(m); done.push([d, c, m]); if (go(rest)) return true; plan[d][c].splice(plan[d][c].lastIndexOf(m), 1); done.pop(); } return false; };
  const ok = go(open); if (ok) done.forEach(([d, c, m]) => plan[d][c].splice(plan[d][c].lastIndexOf(m), 1)); return ok ? done : null;
}
const wait = ms => new Promise(r => setTimeout(r, ms)); let running = false;
async function auto() {
  if (running) return; held = null; if (!missing()) return say('Tuần sau đã đủ người.'); let list = solve(), kept = plan;
  if (!list) { plan = DAYS.map(() => CA.map(() => [])); list = solve(); if (!list) { plan = kept; return say('Chưa tìm được cách xếp đủ người.', 1); } say('Vài ca đang xếp chặn nhau, nên mình xếp lại cả tuần.'); }
  running = true; list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [d, c, m] of list) {
    const from = mates[m].getBoundingClientRect(); if (small) day = d; plan[d][c].push(m); draw(); const chip = $(`.slot[data-d="${d}"][data-c="${c}"] .chip[data-m="${m}"]`), to = chip.getBoundingClientRect();
    if (!still && to.width) chip.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)`, zIndex: 9 }, { transform: `translate(${(from.left - to.left) * .4}px,${(from.top - to.top) * .4 - 40}px) rotate(-4deg)`, offset: .5, zIndex: 9 }, { transform: 'none', zIndex: 9 }], { duration: 460, easing: 'cubic-bezier(.4,0,.2,1)' }); await wait(still ? 0 : small ? 170 : 95);
  }
  running = false; say(`Xong ${list.length} chỗ, không ai phạm luật nghỉ. Giờ chia từ ${Math.min(...MEN.map((_, m) => hoursOf(m)))} đến ${Math.max(...MEN.map((_, m) => hoursOf(m)))} giờ một người.`);
}
$('#auto').addEventListener('click', auto); $('#clear').addEventListener('click', () => { if (running) return; plan = DAYS.map(() => CA.map(() => [])); held = null; draw(); say('Đã xóa. Kéo tên vào ô để xếp lại.'); });

/* ================= Điện thoại nhân viên ================= */
function drawPhone() {
  $$('#who button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === me))); const h = hoursOf(me), list = $('#ph-list'); $('#ph-name').textContent = 'Chào ' + MEN[me]; $('#ph-sum').textContent = h ? `Tuần sau ${h} giờ, tạm tính ${vnd(h * RATE)} đ` : 'Tuần sau chưa có ca nào'; list.replaceChildren();
  plan.forEach((p, d) => { let any = false; p.forEach((s, c) => { if (!s.includes(me)) return; any = true; const e = document.createElement('div'); e.className = 'sh c' + c; e.innerHTML = `<b>${DAYS[d]}</b><span class="tag">${CA[c].n} ${CA[c].t}</span><button type="button" aria-label="Đổi ca ${CA[c].n.toLowerCase()} ${DAYS[d]}">Đổi ca</button>`; $('button', e).addEventListener('click', () => { swapping = swapping === d * 3 + c ? null : d * 3 + c; drawPhone(); });
      if (swapping === d * 3 + c) { plan[d][c] = s.filter(x => x !== me); const can = MEN.map((_, m) => m).filter(m => m !== me && !why(m, d, c)); plan[d][c] = s; const w = document.createElement('div'); w.className = 'swap'; w.append(can.length ? 'Đứng thay được:' : 'Không ai trống ca này. Nhờ quản lý xếp lại nhé.'); can.forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.textContent = MEN[m]; b.addEventListener('click', () => { if (running) return; plan[d][c] = plan[d][c].map(x => x === me ? m : x); swapping = null; draw(); const n = document.createElement('p'); n.className = 'off'; n.style.opacity = 1; n.textContent = `${MEN[m]} nhận ca ${CA[c].n.toLowerCase()} ${DAYS[d]}. Bảng ở trên đã đổi theo.`; $('#ph-list').prepend(n); }); w.append(b); }); e.append(w); }
      list.append(e); }); if (!any) { const o = document.createElement('div'); o.className = 'off'; o.textContent = `${DAYS[d]} nghỉ`; list.append(o); } });
  $('#msg').textContent = plan.map((p, d) => `${DAYS[d]}: ` + p.map((s, c) => `${CA[c].n.toLowerCase()} ${s.length ? s.map(m => MEN[m]).join(', ') : '(trống)'}`).join(' · ')).join('\n');
}
$('#copy').addEventListener('click', async () => { const n = $('#copy-note'); try { await navigator.clipboard.writeText('Lịch tuần sau\n' + $('#msg').textContent); n.textContent = 'Đã chép. Mở nhóm chat của quán rồi dán.'; $$('.re').forEach((r, i) => { r.classList.add('on'); if (!still) r.animate([{ opacity: 0, transform: `translateY(-${140 + i * 60}px) rotate(${i % 2 ? 14 : -12}deg)` }, { opacity: 1, transform: `rotate(${[-2, 3, -4][i]}deg)` }], { duration: 620, delay: 260 + i * 260, fill: 'backwards', easing: 'cubic-bezier(.3,1.35,.5,1)' }); }); } catch { n.textContent = 'Trình duyệt không cho chép. Bạn bôi đen phần chữ ở trên rồi chép tay nhé.'; } });

await document.fonts.ready; layout(); draw(); S = readS(); paint(); addEventListener('resize', () => { layout(); paint(); }); requestAnimationFrame(frame);
