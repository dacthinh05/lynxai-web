/* Lưng Trời: trang là chuyến thang máy. Phòng đứng yên trong khung, cửa khép lại trên phòng cũ, đổi tầng sau cửa rồi mở ra phòng mới. Mọi thứ tính từ vị trí cuộn. Không dùng thư viện ngoài. */
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
root.classList.add('js');

/* ---------- Mặt kim và số tầng ---------- */
const floors = $$('[data-floor]'), ang = f => (4 - f) * -26.5, R = 84; // tầng 1 bên trái, tầng 7 bên phải
const pol = (a, r) => [Math.sin(a * Math.PI / 180) * r, -Math.cos(a * Math.PI / 180) * r];
{
  let s = '<path d="M-116 6A116 116 0 0 1 116 6z" fill="#e9c48c"/><path d="M-109 6A109 109 0 0 1 109 6z" fill="#fff3e6"/><path d="M-56 6A56 56 0 0 1 56 6z" fill="#fbdcbf"/>';
  for (let i = 0; i <= 36; i++) { const a = -90 + i * 5, [x, y] = pol(a, 53), [u, v] = pol(a, i % 2 ? 48 : 44); s += `<path d="M${x} ${y}L${u} ${v}" stroke="#0b5f63" stroke-width="${i % 2 ? 1 : 1.8}"/>`; }
  s += '<g id="kim"><path d="M-3.6 0L-1.3 -66L1.3 -66L3.6 0z" fill="#d43f25"/><path d="M0 -74L6 -61H-6z" fill="#d43f25"/></g><circle r="11" cy="0" fill="#0b5f63"/><circle r="4" cy="0" fill="#e9c48c"/>'; $('#mat').innerHTML = s;
}
const small = () => innerWidth <= 640;
function numbers() { const k = small() ? 150 / 240 : 244 / 240; $('#so').innerHTML = [1, 2, 4, 5, 6, 7].map(f => { const [x, y] = pol(ang(f), R); return `<li><a href="#tang-${f}" data-go="${f}" aria-label="Tầng ${f}: ${{ 1: 'sảnh, đặt phòng', 2: 'ăn sáng', 4: 'phòng Vườn', 5: 'phòng Hiên', 6: 'phòng Khơi', 7: 'mái, hồ bơi' }[f]}" style="left:${x * k}px;top:${y * k}px">${f}</a></li>`; }).join(''); }
numbers();
const kim = $('#kim');

/* ---------- Mặt cửa: Tháp Đôi của Quy Nhơn, mỗi cánh một ngọn. Khép lại thì mặt trời ở giữa ghi số tầng sắp tới ---------- */
$$('.leaf svg').forEach((v, k) => {
  const X = x => k ? x : 500 - x, cy = 500, P = (a, r) => { const t = a * Math.PI / 180; return `${X(Math.cos(t) * r)} ${cy - Math.sin(t) * r}`; }, bien = 668, br = '#e9c48c', sw = k ? 0 : 1;
  const L = q => 'M' + q.map(([x, y]) => `${X(x)} ${y}`).join('L'); let s = '<rect width="500" height="1000" fill="#0b5f63"/>';
  for (let i = 0; i < 8; i++) { const a = -12 + i * 13.5; s += `<path d="M${P(a, 128)}L${P(a, 1300)}L${P(a + 6, 1300)}L${P(a + 6, 128)}z" fill="#0f6d71"/>`; }
  s += `<path d="${L([[0, bien], [500, bien], [500, 1000], [0, 1000]])}z" fill="#084b50"/>`;
  for (let r = 0; r < 9; r++) { const y = bien + 16 + r * (22 + r * 2), n = 34 + r * 6; let d = `M${X(0)} ${y}`; for (let x = 0; x < 500; x += n * 2) d += `Q${X(x + n / 2)} ${y - 9 - r} ${X(x + n)} ${y}T${X(x + n * 2)} ${y}`; s += `<path d="${d}" fill="none" stroke="${br}" stroke-width="${1.6 + r * .16}" stroke-opacity="${.95 - r * .075}"/>`; }
  s += `<path d="${L([[0, bien], [500, bien]])}" stroke="${br}" stroke-width="3"/>`;
  const thap = (c, h, m) => { const q = (x, y) => [c + x * m, bien - y * h], w = (...z) => L(z.map(([x, y]) => q(x, y)));
    s += `<path d="${w([-64, 0], [-64, .05], [-54, .05], [-54, .5], [-62, .53], [-62, .56], [-46, .59], [-44, .68], [-49, .7], [-34, .73], [-31, .82], [-35, .84], [-20, .87], [-15, .95], [0, 1.05], [15, .95], [20, .87], [35, .84], [31, .82], [34, .73], [49, .7], [44, .68], [46, .59], [62, .56], [62, .53], [54, .5], [54, .05], [64, .05], [64, 0])}z" fill="#0b5f63" stroke="${br}" stroke-width="3" stroke-linejoin="round"/>`;
    for (const x of [-42, -31, 31, 42]) s += `<path d="${w([x, .07], [x, .49])}" stroke="${br}" stroke-width="1.5"/>`;
    for (const [x, y] of [[54, .5], [46, .59], [34, .73], [20, .87]]) s += `<path d="${w([-x, y], [x, y])}" stroke="${br}" stroke-width="1.8"/>`;
    s += `<path d="${w([-20, .02], [-20, .27], [-13, .36], [0, .45], [13, .36], [20, .27], [20, .02])}z" fill="#084b50" stroke="${br}" stroke-width="2.2" stroke-linejoin="round"/><path d="${w([-10, .02], [-10, .24], [0, .33], [10, .24], [10, .02])}" fill="none" stroke="${br}" stroke-width="1.4"/><path d="${w([-15, .63], [0, .7], [15, .63])}M${w([-10, .765], [0, .82], [10, .765]).slice(1)}" fill="none" stroke="${br}" stroke-width="1.6"/>`; };
  thap(k ? 192 : 196, k ? 300 : 340, k ? .82 : .92);
  s += `<path d="M${P(-90, 122)}A122 122 0 0 ${sw} ${P(90, 122)}z" fill="#0b5f63"/><path d="M${P(-90, 112)}A112 112 0 0 ${sw} ${P(90, 112)}z" fill="#d43f25"/><path d="M${P(-90, 120)}A120 120 0 0 ${sw} ${P(90, 120)}" fill="none" stroke="${br}" stroke-width="3.5"/>`;
  s += `<path d="M${X(1.5)} 0V1000" stroke="#052c2f" stroke-width="3"/>`; v.innerHTML = s;
});

/* ---------- Cuộn ---------- */
const doors = $('#doors'); let riding = false, hold = 0, needle = -100, vel = 0, last = 0, cur = 0;
/* Lịch của chuyến đi, tính bằng vị trí cuộn. Tầng mở hẳn từ s.mo tới s.dong, giữa hai tầng là một chuyến dài CHUYEN màn.
   NGHI + CHUYEN = 0,875 màn, đúng một lần bấm Page Down, nên bấm phím thì lần nào cũng dừng ở phòng đã mở cửa. */
const NGHI = .25, CHUYEN = .625, dau = () => small() ? 58 : 64, thuoc = document.createElement('i'), tang = $$('.tang');
thuoc.style.cssText = 'position:fixed;top:0;width:0;height:100lvh;visibility:hidden'; document.body.append(thuoc);
/* Trong một chuyến: khép xong ở kin, mở lại từ he, đổi phòng sau cửa ở doi, số trên cửa lật ở lat. Thang đi ngang tầng 3 mà không dừng. */
const THUONG = { kin: .32, he: .62, doi: .47, lat: [.47] }, QUA3 = { kin: .22, he: .8, doi: .51, lat: [.34, .7] };
let lich = [], V = 0;
function measure() {
  const cu = lich.length ? noi(scrollY) : null, cs = cu && lich[cu.i], tyle = cs && scrollY - cs.mo, truoc = V;
  V = thuoc.offsetHeight || innerHeight; const hs = floors.map(e => e.offsetHeight); let n = 0;
  lich = floors.map((e, i) => {
    const h = hs[i], tren = i ? dau() : 0, cuoi = i === floors.length - 1, f = +e.dataset.floor;
    if (still) { const y = e.offsetTop; return { f, mo: i ? y - V / 2 : 0, dong: cuoi ? 1e9 : y + h - V / 2, toi: Math.max(0, y - dau()), h, tren }; }
    const mo = n - tren, dong = mo + Math.max(0, h - V + tren) + NGHI * V, w = tang[i].style;
    /* Khung .tang rộng hơn phòng để phòng ghim được suốt hai chuyến kề nó; lề âm trả lại đúng chỗ */
    const vao = i ? CHUYEN * V : 0, ra = cuoi ? 0 : (NGHI + CHUYEN) * V;
    w.setProperty('--vao', vao + 'px'); w.setProperty('--ra', ra + 'px'); w.setProperty('--le', (i ? (NGHI + CHUYEN) * V + dau() - V - vao : 0) + 'px');
    e.style.setProperty('--h', h + 'px'); e.style.setProperty('--tren', Math.min(tren, V - h) + 'px'); e.style.setProperty('--duoi', tren + h + 'px');
    n = dong + CHUYEN * V + dau(); return { f, mo, dong: cuoi ? 1e9 : dong, toi: mo, h, tren };
  });
  if (cu && !still && cu.i && !riding && (V !== truoc || lich[cu.i].mo !== cs.mo)) scrollTo({ top: lich[cu.i].mo + (V !== truoc ? tyle * V / truoc : tyle), behavior: 'instant' });
}
/* Ở vị trí cuộn y đang là tầng thứ mấy (i), cửa mở bao nhiêu (o), đã đi bao nhiêu phần của chuyến (u, từ tầng a sang a + 1) */
function noi(y) {
  let a = 0; while (a < lich.length - 1 && y >= lich[a + 1].mo) a++; const A = lich[a], B = lich[a + 1];
  if (y <= A.dong || !B) return { i: a, a, u: 0, o: 1, f: A.f, so: A.f, lech: 0 };
  const u = (y - A.dong) / (B.mo - A.dong), c = A.f - B.f > 1 ? QUA3 : THUONG, day = A.f - B.f > 1 ? [A.f, 3, B.f] : [A.f, B.f];
  const o = still ? 1 : u < c.kin ? 1 - sm(u / c.kin) : u < c.he ? 0 : sm((u - c.he) / (1 - c.he)), n = c.lat.filter(l => u >= l).length;
  const gan = c.lat.map(l => (u - l) / .05).find(k => Math.abs(k) < 1);
  return { i: u < c.doi ? a : a + 1, a, u, o, c, f: A.f + (B.f - A.f) * sm((u - c.kin) / (c.he - c.kin)), so: day[n], lech: gan === undefined ? 0 : gan < 0 ? -1 - gan : 1 - gan };
}
const lift = () => noi(scrollY).f;
const bien = $('#bien'), bienSo = $('b', bien), bienTen = $('span', bien), TEN = { 7: 'Mái', 6: 'Phòng Khơi', 5: 'Phòng Hiên', 4: 'Phòng Vườn', 3: 'Giặt ủi, kho chăn ga. Thang không dừng.', 2: 'Bữa sáng', 1: 'Sảnh và lễ tân' };
const ghi = (f, lech = 0) => { if (bien._f !== f) { bien._f = f; bienSo.textContent = f; bienTen.textContent = TEN[f]; } if (bien._l !== lech) { bien._l = lech; bien.style.setProperty('--lech', lech.toFixed(3)); bien.style.setProperty('--ro', (1 - Math.abs(lech) ** 3).toFixed(3)); } };
/* Mỗi tầng có một cách mở riêng, chạy theo --p của tầng đó */
const canh = $$('[data-canh]').map(e => ({ e, i: floors.indexOf(e.closest('.floor')), p: -1 }));
function mo(t) { for (const c of canh) { const p = still ? 1 : (c.i === t.a + 1 ? t.c ? sm(((t.u - t.c.he) / (1 - t.c.he) + .1) / 1.05) : 0 : 1) * (1 - hold); const v = p.toFixed(4); if (v !== c.p) { c.p = v; c.e.style.setProperty('--p', v); } } }
let truoc = -1;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.04, (t - last) / 1000 || .016); last = t; const n0 = noi(scrollY), f = n0.f, aim = ang(f);
  if (still) needle = aim; else { vel += ((aim - needle) * 70 - vel * 9.5) * dt; needle += vel * dt; }
  kim.setAttribute('transform', `rotate(${needle.toFixed(2)})`); const o = Math.max(0, n0.o * (1 - hold)); if (!riding && !hold) ghi(n0.so, n0.lech); if (n0.i !== truoc) { truoc = n0.i; floors.forEach((e, k) => e.classList.toggle('dang', k === truoc)); } const v = o.toFixed(4); if (v !== doors._o) { doors._o = v; doors.style.setProperty('--o', v); doors.style.visibility = o > .97 ? 'hidden' : 'visible'; bien.style.opacity = sm((.015 - o) / .014).toFixed(3); }
  mo(n0); if (floors[n0.i].id === 'tang-2' && o > .9) moiMon(); const n = Math.round(f); if (n !== cur) { cur = n; $$('#so a').forEach(a => +a.dataset.go === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
}
const glide = (from, to, ms) => new Promise(ok => { const t0 = performance.now(); (function s(t) { const k = clamp((t - t0) / ms); hold = from + (to - from) * (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2); k < 1 ? requestAnimationFrame(s) : ok(); })(t0); });
async function ride(id, focus) {
  const e = document.getElementById(id); if (!e || riding) return; const y = lich[floors.indexOf(e)].toi; history.replaceState(null, '', '#' + id);
  if (still) scrollTo(0, y); else {
    riding = true; const far = Math.abs(lift() - (+e.dataset.floor)); ghi(+e.dataset.floor); await glide(hold, 1, 480);
    const y0 = scrollY, ms = 240 + far * 55, t0 = performance.now(); await new Promise(ok => (function s(t) { const k = clamp((t - t0) / ms); scrollTo({ top: y0 + (y - y0) * sm(k), behavior: 'instant' }); k < 1 ? requestAnimationFrame(s) : ok(); })(t0));
    await glide(1, 0, 640); riding = false; rut();
  }
  if (focus) focus.focus({ preventScroll: true }); else { e.tabIndex = -1; e.focus({ preventScroll: true }); }
}
document.addEventListener('click', ev => { const a = ev.target.closest('a[href^="#tang-"]'); if (!a || ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); if (a.dataset.room) { form.phong.value = a.dataset.room; total(); } ride(a.getAttribute('href').slice(1)); });

/* ---------- Đặt phòng ---------- */
const form = $('#form'), iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), day = 864e5, vnd = n => n.toLocaleString('vi-VN') + ' đ';
const now = new Date(); form.den.min = iso(now); form.den.value = iso(new Date(+now + 7 * day)); form.di.value = iso(new Date(+now + 9 * day));
const nights = () => Math.round((new Date(form.di.value) - new Date(form.den.value)) / day);
/* Ngày chưa ổn thì trả về câu báo, ổn thì trả về chuỗi trống. */
const loiNgay = () => !form.den.value || !form.di.value ? 'Bạn chọn đủ ngày nhận và ngày trả nhé.' : form.den.value < form.den.min ? 'Ngày nhận phòng phải từ hôm nay trở đi.' : nights() > 0 ? '' : 'Ngày trả phòng phải sau ngày nhận.';
function total() { $('#loi').textContent = $('#xong').textContent = ''; const l = loiNgay(), n = l ? 0 : nights(), r = $('input[name=phong]:checked', form); if (form.den.value) form.di.min = iso(new Date(+new Date(form.den.value) + day)); $('#tong').innerHTML = n > 0 ? `${n} đêm, gồm ăn sáng<b>${vnd(n * r.dataset.gia)}</b>` : l; const so = { khoi: '602', hien: '503', pho: '401' }[r.value]; if ($('#so-phong').textContent !== so) { $('#so-phong').textContent = so; lac(); } $('#gia-nut').textContent = n > 0 ? ', ' + vnd(n * r.dataset.gia) : ''; $('#ai').textContent = form.ten.value.trim() || 'Tên bạn ở đây'; }
function lac() { if (!still) $('#khoa').animate([{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-6deg' }, { rotate: '3.4deg' }, { rotate: '-1.4deg' }, { rotate: '0deg' }], { duration: 1500, easing: 'ease-in-out' }); }
/* Bữa sáng: chọn món nào thì ảnh món đó kéo xuống phủ lên. Trang tự đưa đủ bốn món một lượt rồi thôi, khách chạm vào là dừng. */
const mons = $$('.menu button'), dia = $$('[data-mon]'); let dang = 0, tu = 0;
function dua(i) { if (i === dang) return; dia.forEach((m, k) => { m.classList.toggle('cu', k === dang); m.classList.toggle('len', k === i); }); mons.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); dang = i; }
mons.forEach((b, i) => { const chon = () => { daMoi = true; clearInterval(tu); dia.forEach(m => { m.loading = 'eager'; }); dua(i); }; b.addEventListener('click', chon); b.addEventListener('focus', chon); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') chon(); }); });
let daMoi = false; function moiMon() { if (daMoi) return; daMoi = true; dia.forEach(m => { m.loading = 'eager'; }); if (still) return; let k = 0; tu = setInterval(() => { dua(++k % 4); if (k === 4) clearInterval(tu); }, 2600); }
/* Ngày trên bộ chọn có thể phát nhiều sự kiện input lúc khách kéo. Chỉ cập nhật vùng đọc khi lựa chọn đã chốt bằng change. */
form.addEventListener('input', e => { if (e.target.name === 'ten') $('#ai').textContent = e.target.value.trim() || 'Tên bạn ở đây'; });
form.addEventListener('change', total); total();
form.addEventListener('submit', e => {
  e.preventDefault(); const L = $('#loi'), stop = (m, f) => { L.textContent = m; $('#xong').textContent = ''; f.focus(); }; L.textContent = '';
  const l = loiNgay(); if (l) return stop(l, !form.den.value || form.den.value < form.den.min ? form.den : form.di); if (!form.ten.value.trim()) return stop('Bạn chưa ghi tên.', form.ten); if (!/^\d{9,12}$/.test(form.sdt.value.replace(/[\s.+-]/g, ''))) return stop('Số điện thoại cần 9 đến 12 chữ số.', form.sdt);
  $('#xong').textContent = `Đã ghi phòng ${$('input[name=phong]:checked + span b', form).textContent}, ${nights()} đêm cho ${form.ten.value.trim()}. Đây là trang mẫu nên chưa có phòng nào được giữ.`; lac();
});

/* ---------- Khởi động: cửa đang khép, mở ra khi ảnh mái đã sẵn ---------- */
if (!still) root.classList.add('chay'); measure(); addEventListener('load', measure); let rw = innerWidth; addEventListener('resize', () => { measure(); if (innerWidth !== rw) { rw = innerWidth; numbers(); } }); { const r = new ResizeObserver(measure); floors.forEach(e => r.observe(e)); }
const neo = floors.findIndex(e => '#' + e.id === location.hash); if (neo > 0) { const toi = () => scrollTo({ top: lich[neo].toi, behavior: 'instant' }); toi(); addEventListener('load', () => requestAnimationFrame(toi), { once: true }); }
/* Phòng kế tiếp nằm chờ sau phòng đang xem, nên bấm Tab sang nó thì phải đưa thang tới đó */
addEventListener('focusin', ev => { const e = ev.target, k = floors.findIndex(x => x !== e && x.contains(e)); if (still || riding || k < 0) return; requestAnimationFrame(() => { const t = noi(scrollY); if (riding || t.i === k && t.o > .97) return; const L = lich[k], y = e.getBoundingClientRect().top - floors[k].getBoundingClientRect().top; scrollTo({ top: L.mo + clamp(y - V * .5, 0, Math.max(0, L.h - V + L.tren)), behavior: 'instant' }); }); });
if (!still) { hold = 1; ghi(7); } requestAnimationFrame(frame);
/* Đồng hồ tầng thò xuống dưới thanh lanh tô. Phòng đang xem có chữ ở chỗ đó thì rút lên; cửa khép thì luôn hiện. */
const chu = $$('.roof-t > *, .card, .txt > *, .menu, .desk > h2, .desk fieldset, .desk .two, .desk form > .btn, .desk p, .khoa, .know > *, .sanh footer, .slab p, .slab b').map(e => ({ e, k: floors.indexOf(e.closest('.floor')) }));
const vuong = () => { const t = noi(scrollY), x = innerWidth / 2, rong = small() ? 75 : 122, day = small() ? 83 : 128; return t.o > .5 && chu.some(({ e, k }) => { if (!still && k !== t.i) return false; const r = e.getBoundingClientRect(); return r.width && r.top < day + 12 && r.bottom > 50 && r.left < x + rong && r.right > x - rong; }); };
const rut = () => root.classList.toggle('rut', !riding && vuong());
addEventListener('scroll', rut, { passive: true }); addEventListener('resize', rut);
if (!still) { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); await new Promise(r => setTimeout(r, 450)); await glide(1, 0, 1300); }
