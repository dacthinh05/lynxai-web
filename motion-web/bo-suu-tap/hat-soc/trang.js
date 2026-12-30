import { ConRoi, LoXo, em, taiHinh } from './con-roi.js?v=dich-ngam-1';
import { HAT, tien, can } from './hat.js';
import { HatRoi } from './hat-roi.js?v=dich-ngam-1';
import { mayAnh, soiRang, chonHat, denPin } from './tro-choi.js?v=dich-ngam-1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], tinh = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Mỗi tấm ảnh: miệng để nhai, tai để giật, thân để giật mình. Tọa độ theo khung ảnh rộng 1280, cao 853 nếu không ghi khác. */
const DIEM = {
  'coi-hang': { cao: 1149.5, mieng: [642, 218, 30], tai: [519, 95], than: [515, 215, 190, 170] },
  'trong-khay': { mieng: [697, 522, 34], tai: [591, 385], than: [505, 560, 215, 210] },
  camera: { mieng: [704, 282, 32], tai: [562, 132], than: [500, 190, 250, 150] },
  'hoi-thang': { mieng: [784, 490, 34], tai: [704, 300], than: [700, 430, 240, 190] },
  nhom: { cao: 1288, mieng: [549, 797, 70], tai: [470, 180], than: [580, 700, 700, 700] },
  'om-hat': { mieng: [330, 290, 40], tai: [580, 120], than: [560, 420, 330, 380] },
  've-nha': { mieng: [1200, 372, 34], tai: [1046, 220], than: [940, 390, 320, 230] },
};
/* Chọc nó: phản ứng nằm ngay tại con sóc. bong là chỗ gắn bong bóng cạnh miệng (t: mọc sang trái), moi là câu gọi tay lúc cuộn tới, cau là mỗi lần bấm một câu.
   Khay và bông hướng dương có hạt văng ra: nguon là miệng khay hay chỗ bông khuyết, dich là mặt sàn hứng hạt, muc là mỗi lần bấm văng bao nhiêu.
   Bốn cảnh còn lại có trò riêng trong tro-choi.js: tro là trò nào, nghi là số mili giây nó bận hụp, chưa bấm tiếp được. */
const rd = (a, b) => a + Math.random() * (b - a), sanKhay = () => { const x = rd(800, 1245), z = rd(x > 1130 ? 640 : 655, 838); return x > 815 && x < 975 && z > 672 && z < 800 ? [x + 165, z] : [x, z]; }, sanTruoc = () => [rd(18, 285), rd(772, 842)];
const TRO = {
  'coi-hang': { bong: [700, 178], moi: 'Đang coi hàng, đừng chọc.', cau: ['Chắc gió thổi.', 'Hạt lép tôi mới bỏ ra.', 'Chị kêu coi thì tôi coi.', 'Còn hạt nào đâu mà rớt.'], nay: [380, 660], san: { cao: 1149.5 * 1.09, bet: .6, co: z => .8 + .3 * (z - 1090) / 100, giu: p => { p.x = Math.min(1240, Math.max(50, p.x)); p.z = Math.min(1186, Math.max(p.x > 330 && p.x < 960 ? 1152 : 1098, p.z)); }, thay: p => 1 - em(150, 400, p.h) * .8 }, dich: () => { const x = rd(560, 1235); return [x, rd(x < 960 ? 1156 : 1100, 1186)]; }, muc: [[4, [[735, 318]]], [8, [[735, 318]]], [13, [[735, 318], [640, 280]]], [1, [[735, 318]]]] },
  'trong-khay': { bong: [722, 492], moi: 'Đừng đụng vô tôi.', cau: ['Hạt dưới đất là khách làm rớt.', 'Thấy chưa? Nó tự nhảy ra.', 'Thôi, đừng bấm nữa, hết hàng.', 'Còn đúng một hột.', 'Để đó, tối tôi dọn.'], san: { cao: 853, bet: .74, co: z => .82 + .36 * (z - 620) / 230, giu: p => { if (p.z > 760 && p.x < 520) { p.x = Math.min(288, Math.max(8, p.x)); p.z = Math.min(846, Math.max(766, p.z)); return; } p.z = Math.min(844, Math.max(636, p.z)); const l = p.z < 700 ? 794 : 772 + Math.max(0, 730 - p.z); if (p.x < l) { p.x = l; p.vx = Math.abs(p.vx) * .4; } const m = p.l == 6 ? 1195 : 1268; if (p.x > m) { p.x = m; p.vx *= -.3; } }, thay: p => p.vx < 0 || p.x < 400 ? (p.x < 292 ? 1 : 0) : em(778, 812, p.x) }, muc: [[9, [[640, 590]], true], [13, [[640, 590]], true], [18, [[640, 590], [190, 545]]], [1, [[640, 590]]], [4, [[190, 545]]]] },
  camera: { bong: [738, 232], moi: 'Tôi canh máy cho.', cau: ['Con đó giống tôi thôi.', 'Hình này ghép.', 'Bữa đó tôi sưng má.', 'Thôi, máy hết giấy rồi.'], tro: mayAnh },
  'hoi-thang': { bong: [775, 250, 't'], moi: 'Ưm?', cau: ['Ăng ôn á.', 'Ăng âu.', 'Áy ụp ỏng ồi.', 'Ưm.'], tro: soiRang },
  'om-hat': { bong: [690, 270], moi: 'Của tôi đó.', cau: ['Gốc này nè.', 'Hay gốc kia?', 'Khoan, để nhớ.', 'Thôi, ăn luôn khỏi chôn.'], tro: chonHat, nghi: 460 },
  've-nha': { bong: [1035, 170, 't'], moi: 'Tôi về nha.', cau: ['Tôi có lấy gì đâu.', 'Má tôi hồi giờ vậy.', 'Không có ai hết.', 'Ngủ ngon nha.'], tro: denPin },
};

/* Một khung WebGL dùng chung, tấm nào đang giữa màn hình thì khung nằm đè đúng lên tấm đó. */
const O = $$('[data-soc]'), c = document.createElement('canvas'), nay = new LoXo(0, 520, 17), thay = new Set(); let con, o = null, cho = null, d, t = 0, cu = 0, nhai = 0, y1 = 0, giat = 2, tg = 0, chay = false; c.setAttribute('aria-hidden', 'true'); c.className = 'con';
function uon(x0, y0, r) {
  let x = x0, y = y0;
  const [mx, my, mr] = d.mieng, m = Math.exp(-((x0 - mx) ** 2 + (y0 - my - mr * .3) ** 2) / (mr * mr)); y += m * y1 * mr * .1; x += m * y1 * mr * .03;
  if (nay.x) { const [a, b, p, q] = d.than; y -= nay.x * (1 - em(.72, 1.3, Math.hypot((x0 - a) / p, (y0 - b) / q))); }
  if (tg) { const ex = x0 - d.tai[0], ey = y0 - d.tai[1], s = Math.exp(-(ex * ex + ey * ey) / 1500) * tg; x += s * 9; }
  r[0] = x; r[1] = y;
}
function dat() { if (!o || !con) return; con.kho(o.clientWidth, o.clientWidth * con.cao / 1280, Math.min(devicePixelRatio, 2)); }
async function chon(e) {
  if (e == o) cho = null; if (e == o || e == cho || !e) return; const anh = e.querySelector('img'); cho = e; if (!anh.complete) await new Promise(ok => { anh.addEventListener('load', ok, { once: true }); anh.addEventListener('error', ok, { once: true }); }); if (cho != e) return; if (!anh.naturalWidth) { cho = null; return; }
  con ??= new ConRoi(c, { rong: 1280, cao: 853, cot: 150, hang: 100 }); const [hinh] = await Promise.all([taiHinh(anh.currentSrc || anh.src), con.san()]); if (cho != e) return hinh.close(); cho = null; o = e; d = DIEM[e.dataset.soc]; con.khoAnh(1280, d.cao || 853); con.nap('a', hinh); hinh.close(); nay.dat(0); nhai = 1.4; c.parentNode?.classList.remove('co'); dat(); ve(); e.append(c); e.classList.add('co'); if (!chay) { chay = true; requestAnimationFrame(khung); }
}
const ve = () => con.ve(uon, [0, 0, o.clientWidth / 1280]);
function khung(g) {
  if (!o || !thay.has(o)) { chay = false; o = null; c.parentNode?.classList.remove('co'); c.remove(); return; } requestAnimationFrame(khung); const dt = Math.min(.034, (g - cu) / 1000 || .016); cu = g; if (document.hidden) return; t += dt;
  nhai -= dt; if (nhai < -2.2) nhai = .9 + Math.random(); y1 = nhai > 0 ? Math.sin(t * 19) * Math.min(1, nhai * 4) : 0;
  giat -= dt; tg = giat < 0 ? Math.sin(giat * -26) * Math.exp(giat * 6) : 0; if (giat < -.8) giat = 1.5 + Math.random() * 4; nay.di(dt); if (!c.isConnected || con.w != o.clientWidth) dat(); ve();
}
if (!tinh) { let hen = 0; const lech = e => { const r = e.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); }, tim = () => { hen = 0; const e = [...thay].sort((a, b) => lech(a) - lech(b))[0]; if (e) chon(e).catch(() => { o = cho = null; }); else if (!chay) o = null; }, goi = () => { hen ||= requestAnimationFrame(tim); }; const mat = new IntersectionObserver(ds => { ds.forEach(e => e.isIntersecting ? thay.add(e.target) : thay.delete(e.target)); goi(); }); O.forEach(e => mat.observe(e)); addEventListener('scroll', goi, { passive: true }); addEventListener('resize', dat); }

/* Bong bóng cạnh miệng và trò của từng cảnh. Cột chữ bên cạnh giữ nguyên câu gốc. */
O.forEach(e => {
  const T = TRO[e.dataset.soc]; if (!T) return; const cao = DIEM[e.dataset.soc].cao || 853, b = document.createElement('p'), san = T.san && !tinh ? new HatRoi(e, T.san) : null, nut = e.querySelector('.cham'); let i = 0, gio = -1e4, hen = 0;
  b.className = 'bong' + (T.bong[2] ? ' t' : ''); b.setAttribute('aria-live', 'polite'); b.hidden = true; b.style.setProperty('--x', T.bong[0] / 12.8 + '%'); b.style.setProperty('--y', T.bong[1] / cao * 100 + '%'); e.append(b); const tro = T.tro?.(e, tinh);
  const noi = (cau, lop) => { b.textContent = cau; b.hidden = false; b.classList.remove('bat', 'moi-tay'); b.style.width = ''; const v = document.createRange(); v.selectNodeContents(b); const ds = [...v.getClientRects()], cs = getComputedStyle(b), f = parseFloat(cs.fontSize); b.style.width = (Math.max(...ds.map(r => r.right)) - Math.min(...ds.map(r => r.left)) + parseFloat(cs.paddingLeft) * 2 + 1) / f + 'em'; b.classList.add(lop); }, vang = (n, nguon, dau) => nguon.forEach((g, k) => san?.ban(Math.ceil(n / nguon.length), g, T.dich || (g[0] < 400 ? sanTruoc : sanKhay), { dau: dau && !k, cao: T.nay || (n > 11 ? [700, 1240] : [560, 980]) }));
  new IntersectionObserver((ds, io) => { if (!ds[0].isIntersecting) return; io.disconnect(); if (i) return; noi(T.moi, 'moi-tay'); if (T.muc) vang(2, T.muc[0][1]); }, { threshold: .6 }).observe(nut);
  nut.addEventListener('click', () => { const g = performance.now(); if (g - gio < (!tinh && T.nghi || 140)) return; gio = g; const k = i++ % T.cau.length; const khuat = tro?.(k); clearTimeout(hen); if (khuat) { b.hidden = true; hen = setTimeout(noi, khuat, T.cau[k], 'bat'); } else noi(T.cau[k], 'bat'); if (tinh) return; nhai = 1.1; giat = -.01; nay.v += o == e ? 330 + 50 * Math.min(k, 2) : 0; if (T.muc) vang(...T.muc[k % T.muc.length]); });
});

/* Lời hiện lần lượt khi cảnh vào tầm mắt. Không có mã thì lời vẫn nằm sẵn đó. */
if (!tinh) { const io = new IntersectionObserver(ds => ds.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ra'); io.unobserve(e.target); } }), { threshold: .35 }); $$('.thoai').forEach(e => { [...e.children].forEach((l, i) => l.style.setProperty('--i', i)); e.classList.add('cho'); io.observe(e); }); }

/* Túi của khách: bảng giá, má con sóc và nút cộng trừ cùng ghi vào đây. */
const tui = Object.fromEntries(HAT.map(h => [h.id, 0])); let trongMa = 0; const GIAO = 20000;
const nghin = n => n / 1000 + '<span class="ng"> ngàn</span>', soLang = () => HAT.reduce((a, h) => a + tui[h.id], 0), giao = () => $('[name=nhan]:checked').value == 'giao';
export function them(id, n) { tui[id] = Math.max(0, tui[id] + n); ghi(); }
$('#bang').innerHTML += '<thead><tr><th scope="col">Hạt</th><th scope="col">1 lạng</th><th scope="col">Nửa ký</th><th scope="col">1 ký</th></tr></thead><tbody>' + HAT.map(h => `<tr><th scope="row"><img src="${h.id}-le.webp" alt="" width="56" height="56" loading="lazy">${h.ten}</th>${[1, 5, 10].map(n => `<td><button type="button" data-h="${h.id}" data-n="${n}" aria-label="Bỏ ${can(n)} ${h.thuong} vô túi, ${tien(h.gia * n)}">${nghin(h.gia * n)}</button></td>`).join('')}</tr>`).join('') + '</tbody>';
const GIU = ['Ê, còn phần tôi.', 'Lấy vừa thôi, khay của tôi mà.', 'Loại đó dở lắm. Để tôi ăn giùm cho.', 'Mua nhiều vậy ăn sao hết?', 'Thôi, vơ hết khay luôn đi.']; let lan = 0;
$('#bang').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const h = HAT.find(x => x.id == b.dataset.h), n = +b.dataset.n; them(h.id, n); $('#giu').textContent = GIU[lan++ % GIU.length]; $('#vua').textContent = `Đã bỏ ${can(n)} ${h.thuong} vô túi.`; giat = -.01; nhai = .8; b.classList.remove('an-roi'); void b.offsetWidth; b.classList.add('an-roi'); });
$('#ds').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { h, n } = b.dataset; them(h, +n); ($(`#ds button[data-h="${h}"][data-n="${n}"]`) || $('#dat')).focus({ preventScroll: true }); });
$('#lay').addEventListener('click', () => document.dispatchEvent(new Event('lay-ma'))); document.addEventListener('ma', e => { trongMa = e.detail; ghi(); }); $$('[name=nhan], #gio').forEach(e => e.addEventListener('change', ghi));
function ghi() {
  const n = soLang(), co = HAT.filter(h => tui[h.id]), hat = co.reduce((a, h) => a + h.gia * tui[h.id], 0), ca = hat + (n && giao() ? GIAO : 0); $('#xong').textContent = '';
  $('#ds').innerHTML = co.map(h => `<li><img src="${h.id}-le.webp" alt="" width="48" height="48"><b>${h.ten}</b><span class="so"><button type="button" data-h="${h.id}" data-n="-1" aria-label="Bớt một lạng ${h.thuong}">−</button><output>${can(tui[h.id])}</output><button type="button" data-h="${h.id}" data-n="1" aria-label="Thêm một lạng ${h.thuong}">+</button></span><span class="t">${tien(h.gia * tui[h.id])}</span></li>`).join('') || '<li class="khong">Túi chưa có gì. Con sóc cũng đang chờ.</li>';
  $('#phi').hidden = !n || !giao(); $('#tong2').textContent = tien(ca); $('#chep').disabled = !n; $('#ngam').hidden = !trongMa; $('#ngam span').textContent = `Con sóc đang ngậm ${can(trongMa)}, chưa tính vô đây.`;
  $('#tuiDau').textContent = n ? `Túi: ${can(n)}` : 'Túi của bạn'; $('#vua2').textContent = n ? `Trong túi ${can(n)}, ${tien(hat)}.` : 'Bấm vô giá nào thì bỏ vô túi chừng đó.'; $('#coi').textContent = trongMa ? `Về hả? Còn ${can(trongMa)} trong má kìa.` : 'Về hả? Lại đây chị coi má.';
}
$('#chep').addEventListener('click', async () => {
  const co = HAT.filter(h => tui[h.id]), gio = $('#gio').value, chu = ['Đầy Má, tiệm hạt rang (đơn mẫu)', ...co.map(h => `- ${h.ten}: ${can(tui[h.id])}, ${tien(h.gia * tui[h.id])}`), giao() ? `Giao tận nhà: ${tien(GIAO)}` : 'Ghé tiệm lấy', `Lúc: ${gio}`, `Tổng: ${$('#tong2').textContent}`].join('\n').replaceAll('\u00a0', ' ');
  try { await navigator.clipboard.writeText(chu); $('#xong').textContent = 'Chép rồi. Dán vô tin nhắn là gửi được.'; } catch { const v = document.createElement('textarea'); v.value = chu; v.style.cssText = 'position:fixed;opacity:0'; document.body.append(v); v.select(); const ok = document.execCommand('copy'); v.remove(); $('#chep').focus({ preventScroll: true }); $('#xong').textContent = ok ? 'Chép rồi. Dán vô tin nhắn là gửi được.' : 'Máy không cho chép. Bạn chụp màn hình phiếu này giùm.'; }
});
ghi();
