/* Sợi nào ngứa: cầm miếng len cọ lên da con cừu, cọ nhiều thì nó gãi. */
import { SOI, so, theoDoi, doiSo } from './tiem.js';
import { kep, em } from './len.js';
import { Canh, $, tinh, keo, dan } from './canh.js';
import { Cuu } from './cuu.js';
const cuu = new Cuu(), KIEU = {
  vua: ['vua', .3, 'Cái này êm. Cọ nữa đi.', ['Êm.', 'Cọ bên kia nữa.', 'Rồi, nhột chút thôi.'], 'Sợi vừa kéo từ lông tơ nên mềm, quàng sát da được.'],
  to: ['to', 1.25, 'Ê ê, cái này đâm.', ['Ngứa!', 'Ngứa quá trời.', 'Thôi, tui đi méc má.'], 'Sợi to dày hơn, ấm hơn, mà lông cứng nên cọ vô da là ngứa. Hợp mặc ngoài áo cổ cao.'],
  lot: ['to', .12, 'Có áo rồi, cọ thoải mái.', ['Hổng thấy gì.', 'Cho tui xin luôn cái áo này.'], 'Cũng sợi to đó, có lớp áo ở trong thì hết ngứa mà vẫn ấm.'],
};
let v, X, Y, kieu = 'vua', mieng = [0, 0], dich = null, truoc = null, no = 0, gai = 0, dem = 0, tuDong = 0, vet = [], aoLen = 0;
const laySoi = $('#laySoi'), datDau = () => laySoi.classList.toggle('roi', so.soi == KIEU[kieu][0]);
const ghi = () => { $('#soGai').textContent = dem; $('#loiNgua').textContent = KIEU[kieu][4]; laySoi.querySelector('span').textContent = `Lấy ${SOI[KIEU[kieu][0]][0]}`; datDau(); };
const canh = new Canh('#ngua', {
  dat(s) { const { W, H, nho } = s; if (nho) { v = Math.min(W / 412, (s.duoi - s.tren - 58) / 312); X = W * .5 + 35 * v; Y = s.duoi - 158 * v; } else { v = Math.min(W * .56 / 370, H * .8 / 305); X = W - 215 * v; Y = H * .565; } mieng = [X - 45 * v, Y + 6 * v]; const k = $('#coXat'); k.style.cssText = `left:${X - 150 * v}px;top:${Y - 96 * v}px;width:${200 * v}px;height:${190 * v}px`; },
  vao() { tuDong = 1.7; },
  buoc(s, dt) {
    if (tuDong > 0) { tuDong -= dt; dich = tuDong > 0 ? [X + (-52 + Math.sin(tuDong * 11) * 46) * v, Y + (4 + Math.sin(tuDong * 4) * 22) * v] : null; if (tuDong <= 0) truoc = null; }
    const nghi = [X - 45 * v, Y + 6 * v], q = dich || nghi; mieng = [dan(mieng[0], q[0], dich ? 26 : 5, dt), dan(mieng[1], q[1], dich ? 26 : 5, dt)];
    if (dich) { const d = truoc ? Math.hypot(mieng[0] - truoc[0], mieng[1] - truoc[1]) / v : 0; truoc = [...mieng]; if (d > .4) { no += d * KIEU[kieu][1]; if (KIEU[kieu][1] > .2 && Math.random() < d * KIEU[kieu][1] * .02) { vet.push({ x: (mieng[0] - X) / v + Math.random() * 40 - 20, y: (mieng[1] - Y) / v + Math.random() * 30 - 15, a: Math.min(1, KIEU[kieu][1]) }); if (vet.length > 16) vet.shift(); } } }
    if (no > 210 && gai <= 0) { no = 0; gai = kieu == 'to' ? 1.1 : .55; dem++; ghi(); const l = KIEU[kieu][3]; canh.noi(l[Math.min(l.length - 1, Math.floor(dem / (kieu == 'to' ? 2 : 1)) % l.length)]); }
    gai = Math.max(0, gai - dt); for (const q of vet) q.a -= dt * .09; vet = vet.filter(q => q.a > 0); aoLen = dan(aoLen, kieu == 'lot' ? 1 : 0, 9, dt);
  },
  ve(s) {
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
