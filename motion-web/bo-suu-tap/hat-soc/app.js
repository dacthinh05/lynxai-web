import { ConRoi, LoXo, kep, em, tai } from './con-roi.js';
import { HAT, tien } from './hat.js';
import { them } from './trang.js';
const $ = s => document.querySelector(s), tinh = matchMedia('(prefers-reduced-motion:reduce)').matches, doc = n => n < 1e5 && n % 1e4 == 0 ? (n == 1e4 ? 'mười' : ['hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'][n / 1e4 - 2] + ' chục') + ' ngàn' : n.toLocaleString('vi-VN') + ' đồng';
const dau = $('#dau'), cCon = $('#con'), khay = $('#khay'), eSoc = $('#soc'), eChu = $('#chu'), chu2 = [...document.querySelectorAll('#ten span')];
const DAY = 10;
const CAU = ['Tôi nếm thử thôi.', 'Tôi có ăn gì đâu.', 'Má tôi hồi giờ vậy mà.', 'Nhà tôi ai cũng tròn mặt.', 'Tôi giữ giùm khách đó.', 'Chắc tại hồi hôm thức khuya.', 'Cái cân này sai rồi.', 'Thêm một lạng nữa thôi.', 'Đừng có nhìn tôi.', 'Ưm.'];
const DICH = [(h, n, g) => `${h.thuong} ${doc(h.gia)} một lạng.`, (h, n, g) => `hai lạng rồi, ${tien(g)}.`, h => `${h.thuong} mới rang hồi sáng.`, (h, n, g) => `bốn lạng, tính ${tien(g)}.`, (h, n, g) => `năm lạng, tức là nửa ký.`, (h, n, g) => `tới giờ là ${tien(g)}.`, () => 'cân đúng, bảy lạng.', (h, n, g) => `tám lạng, ${tien(g)}.`, () => 'còn chỗ cho đúng một lạng.', (h, n, g) => `đủ một ký, ${tien(g)}, hết chỗ.`];
const HOI = [['Còn hạt điều không?', n => n ? 'Hết rồi, hết sạch rồi.' : 'Còn. Mà chừa tôi một ít.', n => n ? 'Dạ còn, đừng nghe nó.' : 'Dạ còn, ba chục ngàn một lạng.'], ['Giao nhà được không?', () => 'Xa lắm, đi tới nơi là hết.', () => 'Dạ giao trong ngày, hai chục ngàn.'], ['Mấy giờ đóng cửa?', () => 'Chừng nào tôi buồn ngủ.', () => 'Dạ tám giờ tối.'], ['Em có ăn vụng không?', n => n ? 'Không có. Tôi nói thiệt.' : 'Không. Khách kiểm má tôi đi.', n => n ? `Dạ có, ${n} lạng.` : 'Dạ chưa. Còn sớm.']];
/* Má càng đầy càng rụng chữ: phụ âm đầu mất trước, phụ âm cuối mất sau. */
export function ngong(cau, muc) { if (muc <= 0 || cau.startsWith('Ưm')) return cau; let i = 0; return cau.replace(/\p{L}+/gu, tu => { const thu = i++, hoa = tu[0] != tu[0].toLowerCase(); if (muc < .35 && thu % 2 == 0) return tu; let r = tu.replace(/^(ngh|ng|nh|gh|kh|ch|th|tr|ph|qu|gi(?=\p{L})|[bcdđghklmnpqrstvx])(?=\p{L})/iu, ''); if (muc > .65) r = r.replace(/(?<=\p{L})(ng|nh|ch|[cmnpt])$/iu, ''); return hoa ? r[0].toUpperCase() + r.slice(1) : r; }); }

HAT.forEach((h, i) => { const b = document.createElement('button'); b.dataset.i = i; b.setAttribute('aria-label', `Bốc một lạng ${h.thuong}, ${tien(h.gia)}`); b.innerHTML = `<i style="--a:url(${h.id}.webp)"></i><span style="--n:${[-3, 2, -1.5, 3, -2, 1.5][i]}deg">${h.ten}<b>${h.gia / 1000} ngàn</b></span>`; khay.append(b); });
HOI.forEach(([q], i) => { const b = document.createElement('button'); b.textContent = q; b.dataset.i = i; $('#hoi').append(b); });

/* Tấm ảnh gốc chụp lúc hai má đang đầy. Má xẹp là ép ảnh lại, má đầy là thả về đúng ảnh gốc, nên không lúc nào da bị kéo nhòe. Số đo theo điểm ảnh gốc 1550x1560. */
const S = { w: 0, h: 0, q: 1, s: 1, x: 0, y: 0, dt: false }, TRUC = 712, CHAN = 1521, MA = [{ x: 347, y: 930, k: new LoXo(0, 150, 9), hat: [] }, { x: 1120, y: 970, k: new LoXo(0, 150, 9), hat: [] }], MIENG = [665, 962];
const trong = []; let con, cam = null, t = 0, cu = 0, dangBay = 0, nhai = 0, hx = 0, hy = 0; const ha = new LoXo(0, 260, 18), px = new LoXo(0, 280, 9), py = new LoXo(0, 280, 9), net = new LoXo(0, 90, 9), tro = { x: 0, y: 0, co: false }, gK = { x: 0, y: 0 };
function kho() {
  S.w = dau.clientWidth; S.h = cCon.clientHeight; S.dt = S.w <= 760; S.q = Math.min(devicePixelRatio, S.dt ? 2.5 : 2); const z = S.dt ? 1 : Math.max(1, kep(Math.min(S.w / 1440, S.h / 900), .62, 2.4)); dau.style.setProperty('--z', z);
  const mep = S.dt ? $('.noi').offsetTop + 3 : S.h - ($('.quay').offsetHeight - 34) * z + 3; S.s = Math.min(S.dt ? S.w * .215 / 390 : (mep - 26 * z) / 1430, 1 / Math.min(devicePixelRatio, 2)); S.x = S.w * (S.dt ? .5 : .5) - TRUC * S.s; S.y = mep - CHAN * S.s; con?.kho(S.w, S.h, S.q);
}
const noi = (a, b) => { eSoc.textContent = ngong(a, trong.length / DAY); eChu.textContent = b; eSoc.classList.remove('moi'); void eSoc.offsetWidth; eSoc.classList.add('moi'); nhai = Math.max(nhai, .5); }, tong = () => trong.reduce((a, x) => a + x.h.gia, 0);
const manMieng = () => { const r = cCon.getBoundingClientRect(); return [r.left + S.x + (MIENG[0] + hx) * S.s, r.top + S.y + (MIENG[1] + hy + 8) * S.s]; };
function ghi() { const d = {}; trong.forEach(x => d[x.h.thuong] = (d[x.h.thuong] || 0) + 1); $('#ke').textContent = trong.length ? 'Trong má: ' + Object.entries(d).map(([a, n], i) => `${n}${i ? '' : ' lạng'} ${a.replace('hạt ', '')}`).join(', ') : 'Trong má nó chưa có gì.'; document.dispatchEvent(new CustomEvent('ma', { detail: trong.length })); $('#lang').textContent = trong.length == DAY ? '1 ký' : trong.length + ' lạng'; $('#tong').textContent = tien(tong()); net.dich = trong.length / DAY; MA.forEach(m => m.k.dich = m.hat.length / 5); if (tinh) { net.dat(net.dich); MA.forEach(m => m.k.dat(m.k.dich)); veLai(); } }
function bay(h, tu, den, xong, { so = 3, cao = 160, tre = 70 } = {}) { if (tinh) { xong(); return; } let con_ = so; for (let i = 0; i < so; i++) { const im = new Image(); im.src = `${h.id}-le.webp`; im.className = 'bay'; im.alt = ''; document.body.append(im); const [a, b] = [tu[0] + (i - (so - 1) / 2) * 34, tu[1] + (i % 2) * 14], q = (Math.random() - .5) * 500, K = []; for (let k = 0; k <= 12; k++) { const u = k / 12, e = u * u * (3 - 2 * u) * .4 + u * .6; K.push({ transform: `translate(${a + (den[0] - a) * e - 37}px,${b + (den[1] - b) * e - Math.sin(u * Math.PI) * cao - 37}px) rotate(${q * u}deg) scale(${u > .86 ? 1 - (u - .86) * 3.6 : 1})` }); } im.animate(K, { duration: 520, delay: i * tre, fill: 'both', easing: 'linear' }).onfinish = () => { im.remove(); if (!--con_) xong(); }; } }
function boc(i, tu) {
  const h = HAT[i]; if (trong.length + dangBay >= DAY) { noi('Ưm. Ưm.', 'Chủ tiệm: Nó nói hết chỗ rồi, kéo má cho nó nhả bớt ra.'); MA.forEach(m => m.k.v += 1.6); return; }
  dangBay++; ha.dich = 1; const b = khay.children[i].getBoundingClientRect(); bay(h, tu || [b.left + b.width / 2, b.top + b.height * .55], manMieng(), () => { dangBay--; ha.dich = dangBay ? 1 : 0; nhai = 1.1; const m = MA[0].hat.length <= MA[1].hat.length ? MA[0] : MA[1], x = { h, m }; m.hat.push(x); trong.push(x); m.k.v += .9; ghi(); const n = trong.length; noi(CAU[n - 1], 'Chủ tiệm: Nó nói ' + DICH[n - 1](h, n, tong())); });
}
function nha(m) { const x = m.hat.pop(); if (!x) return false; trong.splice(trong.indexOf(x), 1); ha.dat(1); ha.dich = 0; m.k.v -= 1.2; const b = khay.children[HAT.indexOf(x.h)].getBoundingClientRect(); bay(x.h, manMieng(), [b.left + b.width / 2, b.top + b.height * .6], () => {}, { cao: 90 }); ghi(); noi(['Ê, của tôi mà.', 'Kéo vậy ai chịu nổi.', 'Từ từ, còn nhai.'][trong.length % 3], `Chủ tiệm: Nó nói trả một lạng ${x.h.thuong}, bớt ${tien(x.h.gia)}.`); return true; }
khay.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !keoHat?.xa) boc(+b.dataset.i); });
$('#hoi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [, a, c] = HOI[b.dataset.i], n = trong.length; noi(n == DAY ? 'Ưm. Ưm ưm.' : a(n), 'Chủ tiệm: ' + c(n)); });
const vetMa = () => { const ds = trong.splice(0); MA.forEach(m => m.hat = []); ds.forEach(x => them(x.h.id, 1)); return ds; };
$('#goi').addEventListener('click', () => { const n = trong.length; if (!n) { noi('Có gì đâu mà gói.', 'Chủ tiệm: Dạ, bốc hạt nào thì bấm vô khay hạt đó.'); return; } const g = tong(), r = $('#goi').getBoundingClientRect(), ds = vetMa(); ha.dich = 1; let c = ds.length; ds.forEach((x, i) => setTimeout(() => bay(x.h, manMieng(), [r.left + r.width / 2, r.top + 20], () => { if (!--c) ha.dich = 0; }, { so: 1, cao: 70 }), tinh ? 0 : i * 90)); ghi(); noi('Trời ơi, trống trơn luôn.', `Chủ tiệm: Dạ gói xong ${n == DAY ? 'một ký' : n + ' lạng'}, ${tien(g)}. Túi để ở cuối trang nha.`); });
document.addEventListener('lay-ma', () => { if (!vetMa().length) return; ghi(); noi('Trời ơi, trống trơn luôn.', 'Chủ tiệm: Dạ, lấy ra bỏ hết vô túi rồi.'); });

/* Kéo hạt từ khay lên miệng bằng chuột */
let keoHat = null; khay.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button || e.pointerType == 'touch') return; keoHat = { i: +b.dataset.i, x: e.clientX, y: e.clientY, xa: false }; }); khay.addEventListener('dragstart', e => e.preventDefault());
addEventListener('pointermove', e => { tro.x = e.clientX; tro.y = e.clientY; tro.co = true; if (!keoHat) return; if (!keoHat.xa && Math.hypot(e.clientX - keoHat.x, e.clientY - keoHat.y) > 10) { keoHat.xa = true; const im = keoHat.im = new Image(); im.src = HAT[keoHat.i].id + '-le.webp'; im.className = 'bay'; im.alt = ''; document.body.append(im); document.body.style.cursor = 'grabbing'; } if (keoHat.xa) { keoHat.im.style.transform = `translate(${e.clientX - 37}px,${e.clientY - 37}px) scale(1.25)`; const m = manMieng(); ha.dich = kep(1.3 - Math.hypot(e.clientX - m[0], e.clientY - m[1]) / 260); } }, { passive: true });
addEventListener('pointerup', e => { const k = keoHat; if (!k) return; if (k.xa) { k.im.remove(); document.body.style.cursor = ''; ha.dich = 0; const m = manMieng(); if (Math.hypot(e.clientX - m[0], e.clientY - m[1]) < 420 * S.s || e.clientY < khay.getBoundingClientRect().top) boc(k.i, [e.clientX, e.clientY]); setTimeout(() => keoHat = null, 0); } else keoHat = null; });

/* Nắm má kéo ra: da giãn theo tay, kéo đủ mạnh thì nó nhả một lạng. */
const doi = e => { const r = cCon.getBoundingClientRect(); return [(e.clientX - r.left - S.x) / S.s, (e.clientY - r.top - S.y) / S.s]; };
const gan = (x, y) => { let b = 1e9, k = 0; const { q, goc } = con; for (let i = 0, j = 0; j < q.length; i += 2, j += 3) { const d = (q[j] - x) ** 2 + (q[j + 1] - y) ** 2; if (d < b) { b = d; k = i; } } return [goc[k], goc[k + 1]]; };
const maNao = (x, y) => { const g = gan(x, y), i = MA.findIndex(m => Math.hypot(g[0] - m.x, (g[1] - m.y) * .9) < 265); return i < 0 ? null : { g, m: MA[i] }; };
cCon.addEventListener('pointerdown', e => { if (!con) return; const p = doi(e), a = maNao(...p); if (!a) return; cam = { ...a, p, nha: false, xa: 0 }; gK.x = a.g[0]; gK.y = a.g[1]; cCon.setPointerCapture(e.pointerId); cCon.style.cursor = 'grabbing'; });
cCon.addEventListener('pointermove', e => { if (!con) return; const p = doi(e); if (!cam) { cCon.style.cursor = maNao(...p) ? 'grab' : ''; return; } const dx = p[0] - cam.p[0], dy = p[1] - cam.p[1], d = Math.hypot(dx, dy), c = 1 / (1 + d / 125); cam.xa = Math.max(cam.xa, d); px.dich = dx * c; py.dich = dy * c; if (d * S.s > 90 && !cam.nha) { cam.nha = true; if (!nha(cam.m)) noi('Đau. Có gì trong đó đâu.', 'Chủ tiệm: Má bên này trống, anh chị kéo chi.'); } });
const tha = () => { if (!cam) return; if (cam.xa * S.s < 6) { cam.m.k.v += 2.2; noi(trong.length ? 'Đừng chọt, rớt bây giờ.' : 'Nhột.', trong.length ? 'Chủ tiệm: Kéo má ra thì nó mới nhả.' : 'Chủ tiệm: Má nó còn trống, bốc cho nó một lạng đi.'); } cam = null; px.dich = py.dich = 0; cCon.style.cursor = ''; }; cCon.addEventListener('pointerup', tha); cCon.addEventListener('pointercancel', tha);

function uon(x0, y0, r) {
  let x = x0, y = y0; const dauW = 1 - em(430, 800, Math.hypot(x0 - 710, (y0 - 720) * .95));
  const mx = Math.abs(x0 - MIENG[0]); if (mx < 120 && y0 > 900) { const k = (1 - em(14, 118, mx)) * em(952, 978, y0) * (1 - em(1000, 1180, y0)); y += k * (ha.x * 24 + nhaiY * 10); }
  const m = MA[+(x0 > TRUC)], xep = 1 - m.k.x, t = Math.abs(x0 - TRUC) - 130; if (t > 0 && y0 > 455) { const vung = (x0 < TRUC ? em(455, 700, y0) : em(540, 800, y0)) * (1 - em(1130, 1430, y0) * .7); x -= Math.sign(x0 - TRUC) * t * .43 * em(0, 170, t) * vung * xep; }
  if (nhaiY && t > 0) { const k = Math.exp(-((x0 - m.x) ** 2 + (y0 - m.y) ** 2) / 52000); y -= k * nhaiY * 7; }
  const kx = px.x, ky = py.x; if (kx || ky) { const d = ((x0 - gK.x) ** 2 + (y0 - gK.y) ** 2) / 52000, k = Math.exp(-d) * (1 - em(1330, 1500, y0)); x += kx * k; y += ky * k; }
  if (dauW) { x += hx * dauW; y += (hy + mui * .5) * dauW; const v = 1 - em(30, 120, Math.hypot(x0 - 690, y0 - 850)); if (v > 0) y -= mui * v * 3; if (y0 < 460 && (x0 < 660 || x0 > 990)) x += (x0 < 700 ? -1 : 1) * em(440, 170, y0) * tai_ * 13; }
  y -= em(1420, 1000, y0) * tho * 5; r[0] = x; r[1] = y; r[2] = 0;
}
let nhaiY = 0, mui = 0, tai_ = 0, tho = 0, giatTai = 3, netCu = -1;
function khung(gio) {
  if (!tinh) requestAnimationFrame(khung); const dt = Math.min(.034, (gio - cu) / 1000 || .016); cu = gio; if (document.hidden || scrollY > S.h) return; if (!tinh) t += dt;
  ha.di(dt); px.di(dt); py.di(dt); net.di(dt); MA.forEach(m => { m.k.di(dt); }); nhai = Math.max(0, nhai - dt); nhaiY = nhai ? Math.abs(Math.sin(t * 17)) * Math.min(1, nhai * 3) : 0; if (nhai) MA.forEach((m, i) => m.k.v += Math.sin(t * 17 + i * 2) * m.hat.length * .022);
  mui = Math.max(0, Math.sin(t * .9) - .35) * Math.sin(t * 26); giatTai -= dt; tai_ = giatTai < 0 ? Math.sin(giatTai * -16) * Math.exp(giatTai * 5) : 0; if (giatTai < -.8) giatTai = 2 + Math.random() * 4; tho = tinh ? 0 : Math.sin(t * 2.6);
  const m = manMieng(), k = 1 - Math.exp(-dt * 7), nx = tinh ? 0 : cam ? px.x * .22 : tro.co ? kep((tro.x - m[0]) / 500, -1, 1) * 24 : Math.sin(t * .6) * 12, ny = tinh ? 0 : cam ? py.x * .16 : tro.co ? kep((tro.y - m[1]) / 400, -1, 1) * 14 : Math.sin(t * .9) * 5; hx += (nx - hx) * k; hy += (ny + ha.x * -5 - hy) * k;
  con.ve(uon, [S.x, S.y, S.s], null, [88 * S.s, 62 * S.s, [0, .11, .09, .5]]); const n = kep(net.x, 0, 1.12); if (Math.abs(n - netCu) > .002) { netCu = n; chu2.forEach((e, i) => { e.style.fontWeight = Math.round(100 + (S.dt ? 230 : 720) * Math.min(1, n)); e.style.transform = `scale(${(1 + n * .05).toFixed(4)},${(1 + n * .02).toFixed(4)})`; }); }
}
const veLai = () => { if (tinh && con) requestAnimationFrame(khung); };
(async () => { const a = await tai('soc.webp'); con = new ConRoi(cCon, { rong: 1550, cao: 1560, cot: 150, hang: 150 }); con.nap('a', a); kho(); requestAnimationFrame(khung); dau.dataset.xong = 1; })().catch(e => { console.warn(e); cCon.style.background = 'url(soc.webp) 50% 60%/auto 60% no-repeat'; });
addEventListener('resize', () => { kho(); veLai(); }); document.fonts?.ready.then(() => { kho(); veLai(); });

/* Bấm bằng chuột hay ngón tay thì không vẽ dấu chọn, chỉ bàn phím mới cần. */
const goc = document.documentElement; addEventListener('pointerdown', () => goc.dataset.chuot = '', true); addEventListener('keydown', e => { if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) delete goc.dataset.chuot; }, true);
