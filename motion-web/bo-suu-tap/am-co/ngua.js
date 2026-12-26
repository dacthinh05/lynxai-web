/* Sợi nào ngứa: cầm miếng len cọ lên da con cừu, cọ nhiều thì nó gãi. */
import { SOI, so, theoDoi, doiSo } from './tiem.js';
import { kep, em, duong } from './len.js';
import { Canh, $, tinh, keo, dan } from './canh.js';
import { Cuu } from './cuu.js';
import { ConCuu, coKhoi, phong } from './dan-cuu.js';
import { cocGo, dan_, bongSan } from './do-vat.js';
const cuu = new Cuu(), KIEU = {
  vua: ['vua', .3, 'Cái này êm. Cọ nữa đi.', ['Êm.', 'Cọ bên kia nữa.', 'Rồi, nhột chút thôi.'], 'Sợi vừa kéo từ lông tơ nên mềm, quàng sát da được.'],
  to: ['to', 1.25, 'Ê ê, cái này đâm.', ['Ngứa!', 'Ngứa quá trời.', 'Thôi, tui đi méc má.'], 'Sợi to dày hơn, ấm hơn, mà lông cứng nên cọ vô da là ngứa. Hợp mặc ngoài áo cổ cao.'],
  lot: ['to', .12, 'Có áo rồi, cọ thoải mái.', ['Hổng thấy gì.', 'Cho tui xin luôn cái áo này.'], 'Cũng sợi to đó, có lớp áo ở trong thì hết ngứa mà vẫn ấm.'],
};
const con = new ConCuu({ vt: -.42, hay: ['khach', 'len', 'nhai', 'xa', 'tro'] }), XA_COC = 1.86;
let san = 0, u = 1, coc = null, dinh = [0, 0], cho = null, giat = 0, v, X, Y, kieu = 'vua', mieng = [0, 0], dich = null, truoc = null, no = 0, gai = 0, dem = 0, tuDong = 0, vet = [], aoLen = 0;
const laySoi = $('#laySoi'), datDau = () => laySoi.classList.toggle('roi', so.soi == KIEU[kieu][0]);
const ghi = () => { $('#soGai').textContent = dem; $('#loiNgua').textContent = KIEU[kieu][4]; laySoi.querySelector('span').textContent = `Lấy ${SOI[KIEU[kieu][0]][0]}`; datDau(); };
const canh = new Canh('#ngua', {
  dat(s) {
    const { W, H, nho } = s; if (coKhoi()) {
      u = nho ? Math.min(W / 448, (s.duoi - s.tren - 70) / 292) : Math.min(W / 1440, H / 860) * 1.72; san = nho ? s.duoi - 36 * u : H * .865; con.dat(nho ? W * .49 : W * .645, san - 150 * u, u); con.san(tinh); v = u * (nho ? 1 : .92);
      const r = 17 * u, h = 176 * u, p = con.ra([XA_COC, -1.55, -.05]); coc = { a: cocGo(s.D, r, h, 'sang', 11), r, h, x: p[0], y: p[1] }; dinh = [p[0], p[1] - h + 26 * u]; mieng = [...dinh]; const q = con.ra([.1, 0, 0]); X = q[0]; Y = q[1]; $('#coXat').style.cssText = `left:${X - 160 * u}px;top:${Y - 100 * u}px;width:${380 * u}px;height:${200 * u}px;border-radius:40px`; return;
    }
    if (nho) { v = Math.min(W / 412, (s.duoi - s.tren - 58) / 312); X = W * .5 + 35 * v; Y = s.duoi - 158 * v; } else { v = Math.min(W * .56 / 370, H * .8 / 305); X = W - 215 * v; Y = H * .565; } mieng = [X - 45 * v, Y + 6 * v]; const k = $('#coXat'); k.style.cssText = `left:${X - 150 * v}px;top:${Y - 96 * v}px;width:${200 * v}px;height:${190 * v}px`; },
  nha() { if (coc) coc.a.width = 0; coc = null; },
  vao() { tuDong = 1.7; },
  buoc(s, dt) {
    if (tuDong > 0) { tuDong -= dt; dich = tuDong > 0 ? [X + ((coKhoi() ? -8 : -52) + Math.sin(tuDong * 11) * 46) * v, Y + (4 + Math.sin(tuDong * 4) * 22) * v] : null; if (tuDong <= 0) truoc = null; }
    const k3 = coKhoi(), nghi = k3 ? dinh : [X - 45 * v, Y + 6 * v], q = dich || nghi; mieng = [dan(mieng[0], q[0], dich ? 26 : 5, dt), dan(mieng[1], q[1], dich ? 26 : 5, dt)];
    if (dich) { const d = truoc ? Math.hypot(mieng[0] - truoc[0], mieng[1] - truoc[1]) / v : 0; truoc = [...mieng]; if (d > .4) { no += d * KIEU[kieu][1]; if (KIEU[kieu][1] > .2 && Math.random() < d * KIEU[kieu][1] * .02) { vet.push({ p: k3 ? con.tim([mieng[0] + (Math.random() * 50 - 25) * v, mieng[1] + (Math.random() * 40 - 20) * v]) : null, x: (mieng[0] - X) / v + Math.random() * 40 - 20, y: (mieng[1] - Y) / v + Math.random() * 30 - 15, a: Math.min(1, KIEU[kieu][1]) }); if (vet.length > 16) vet.shift(); } } }
    if (no > 210 && gai <= 0) { no = 0; gai = kieu == 'to' ? 1.1 : .55; dem++; ghi(); const l = KIEU[kieu][3]; canh.noi(l[Math.min(l.length - 1, Math.floor(dem / (kieu == 'to' ? 2 : 1)) % l.length)]); }
    gai = Math.max(0, gai - dt); for (const q of vet) q.a -= dt * .09; vet = vet.filter(q => q.a > 0); aoLen = dan(aoLen, kieu == 'lot' ? 1 : 0, 9, dt);
    if (!k3) return; const co = dich && truoc, T = con.vao(mieng), dam = kieu == 'to', w = s.t * 2 * Math.PI, q3 = co ? con.vao(mieng) : null; giat = dan(giat, co ? 1 : 0, 10, dt);
    if (co) cho = con.tim(mieng); con.d.giatDa = cho && aoLen < .5 ? [...cho, giat * (dam ? .030 : .012) * Math.sin(w * (dam ? 9 : 4))] : [0, 0, 0, 0];
    /* ngứa thì lùi vô cọc mà cọ mông, êm thì dựa vào miếng len, mắt lim dim */
    con.buoc(s, dt, { trui: 1, lanh: gai ? 0 : .35, tinh, bo: gai && dam ? { x: .13 + Math.sin(w * 2.6) * .10, y: Math.sin(w * 2.6 + 1) * .05, z: 0, ny: -.05 } : co ? { x: Math.sin(w * 1.2) * .02, y: dam ? -.05 : 0, z: dam ? -.07 : .06, ny: 0 } : {},
      rieng: gai && dam ? { huong: [1.75, .30 + Math.sin(w * 2.6) * .06, .22], ngo: [.3, .4, 3], mi: -.1, hip: .6, mieng: [-.26, .05], tai: .4 } : co && !dam ? { huong: [2.38, .10, .20 + Math.sin(w * .8) * .05], ngo: [T[0], -T[1], 1.6], mi: .16, hip: .9, mieng: [.24, 0], tai: .35 } : co ? { huong: [2.62, .02, -.10], ngo: [T[0], -T[1], 1.4], mi: 1.05, mieng: [-.30, .035], tai: -.15 } : null });
  },
  ve(s) { if (coKhoi()) this.veKhoi(s); else this.vePhang(s); },
  veKhoi(s) {
    const { c, but, t, nho, D } = s, song = tinh ? 0 : 1, soi = KIEU[kieu][0], co = Math.hypot(mieng[0] - dinh[0], mieng[1] - dinh[1]) > 30 * u, mauMieng = so.mau == 'kem' ? 'hong' : so.mau; phong(s, '150,96,60', san - 34 * u, { sang: .5, toi: .22, x: .62 });
    bongSan(c, coc.x + 46 * u, coc.y + 2, 84 * u, 11 * u, .42, '92,46,40'); dan_(c, coc.a, D, coc.x - coc.r, coc.y - coc.h - coc.r * .36);
    /* chưa cầm thì miếng len vắt trên đầu cọc */
    const w = 92 * v, R = Math.round(30 * v), vat = !co ? 1 : 0; if (vat) { const x = coc.x, y = coc.y - coc.h, q = 19 * u, P = [[x - q - 3 * u, y + 46 * u], [x - q - 1 * u, y + 12 * u], [x - q * .6, y - 5 * u], [x, y - 8 * u], [x + q * .6, y - 5 * u], [x + q + 1 * u, y + 12 * u], [x + q + 4 * u, y + 40 * u]], L = 122 * u; but.khan({ P: duong(P, L), L, R: Math.round(15 * u), mau: mauMieng, soi, u: u * .55, tua: [0, 0], bong: [2, 4] }); }
    con.bong(c, { mau: '92,46,40', a: .5, rx: 190, ry: 32, x: 34 }); con.ve(s, { mau: so.mau, tru: 1.03, vet: aoLen > .5 ? [] : vet.filter(q => q.p) /* vết cọ lên con cừu phẳng không có chỗ trên da */.map(q => ({ p: q.p, a: q.a })), ao: aoLen > .5 ? ['reu', 'reu', 'reu', 'reu', 'reu'] : null });
    if (!vat) { const T = con.vao(mieng), cong = 2.5 * v; c.save(); c.translate(...mieng); c.rotate(kep(T[0] * .10, -.2, .25) + (dich ? Math.sin(t * 20) * .04 * song : 0)); but.khan({ P: f => [-w / 2 + w * f, (Math.cos((f - .5) * 3.14) - .6) * -cong], L: w, R, mau: mauMieng, soi, u: v * .62, tua: [0, 0], bong: [3, 5] }); c.restore(); }
    const p = con.dinhDau(); s.datNoi(p[0] - (nho ? 30 : 70) * u, p[1] - 12 * u);
  },
  vePhang(s) {
    const { c, but, t } = s, song = tinh ? 0 : 1; cuu.ve(but, { x: X, y: Y, u: v, t, dt: s.dt || 0, tinh, tru: .93, lanh: gai ? .3 : .42, gai: gai > 0 ? 1 : 0, mau: so.mau, mo: dich ? [mieng[0] + 60 * v, mieng[1]] : s.mo, nhin: dich ? true : undefined, mieng: gai ? 'run' : kieu == 'to' ? null : 'cuoi', mi: gai ? .55 : .15, do: aoLen > .5 ? [] : vet, ao: aoLen > .5 ? ['reu', 'reu', 'reu', 'reu', 'reu'] : null, khongKhoi: true, bong: .28 });
    /* miếng len mẫu: một khúc khăn ngắn, mép hơi cong */
    const w = 104 * v, R = Math.round(38 * v), soi = KIEU[kieu][0], lac = dich ? Math.sin(t * 20) * .05 * song : -.06; c.save(); c.translate(...mieng); c.rotate(lac); but.khan({ P: f => [-w / 2 + w * f, Math.sin(f * 3.14) * 5 * v], L: w, R, mau: so.mau == 'kem' ? 'hong' : so.mau, soi, u: v * .72, tua: [0, 0], bong: [3, 7] }); c.restore();
    s.datNoi(s.nho ? X - 96 * v : X - 232 * v, Y - (s.nho ? 156 : 158) * v, false);
  },
});
keo($('#coXat'), canh, { nhan(x, y) { tuDong = 0; dich = [x, y]; truoc = null; canh.noi(KIEU[kieu][2]); }, di(x, y) { dich = [x, y]; if (tinh) { no += 40 * KIEU[kieu][1]; } }, tha() { dich = truoc = null; } });
$('#coThu').onclick = () => { tuDong = 1.7; truoc = null; canh.noi(KIEU[kieu][2]); if (tinh) { if (kieu == 'to') { dem++; ghi(); canh.noi(KIEU.to[3][0]); } canh.veLai(); } };
$('#chonMieng').addEventListener('change', e => { kieu = e.target.value; dem = 0; no = 0; vet = []; ghi(); $('#coThu').click(); });
laySoi.onclick = () => { doiSo({ soi: KIEU[kieu][0] }); datDau(); canh.noi(KIEU[kieu][0] == 'to' ? 'Nhớ mặc áo ở trong đó.' : 'Ừ, lấy cái êm đi.'); if (tinh) canh.veLai(); };
canh.noi('Khoan, tay có lạnh không đó?'); ghi(); theoDoi(() => { datDau(); if (tinh) canh.veLai(); });
