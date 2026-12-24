/* Không ưng thì sao: ba chuyện hay gặp, chuyện nào tiệm làm gì thì cho coi luôn trên cái khăn. */
import { MAU, so, tien, giaKhan, theoDoi } from './tiem.js';
import { kep, em, tron, duong } from './len.js';
import { Canh, $, tinh, keo, dan } from './canh.js';
import { Cuu } from './cuu.js';
const cuu = new Cuu(), CHU = { tuot: 'Đem lại đây, tiệm móc lên cho. Trong một năm thì khỏi tính tiền.', dai: 'Dài quá thì tiệm tháo bớt cho một lần, không tính tiền. Muốn dài thêm thì tính tiền phần thêm.', mau: () => `Trong bảy ngày mà chưa giặt thì tiệm nhận lại, trả 70%. Khăn này là ${tien(Math.round(giaKhan(so) * .7))}.` }, NOI = { tuot: 'Không phải tui cắn đâu.', dai: 'Phần dư cho tui nghen.', mau: 'Khách chê hả? Đưa đây.' };
/* khăn thế vào khi khách chê màu; hai màu len này đều phải nổi trên nền đang dùng */
const THE = { kem: 'nghe', nghe: 'reu', reu: 'kem', do: 'nghe', hong: 'kem' }, NEN_XANH = ['do', 'hong'];
let u, C, Y, x0, x1, R, S, ca = 'tuot', gio = 9, ho = { f: .4, y: 0, mo: 0 };
/* mỗi chuyện là một đoạn diễn theo giờ "gio" tính bằng giây */
function chon(m, cho) { ca = m; gio = tinh ? 9 : 0; if (cho) ho = { ...cho, mo: 0 }; $(`#chuyen [value=${m}]`).checked = true; $('#loiDoi').textContent = typeof CHU[m] == 'function' ? CHU[m]() : CHU[m]; canh.noi(NOI[m]); if (tinh) canh.veLai(); }
const canh = new Canh('#doi-tra', {
  dat(s) { const { W, H, nho } = s; if (nho) { u = Math.min(W / 420, H / 860); C = u * .8; R = Math.round(40 * u); Y = s.duoi - R - 26; x0 = -30; x1 = W * .9; const z = Math.min(W / 440, (Y - R - s.tren - 44) / 306); S = [W * .5 + 35 * z, Y - R + 6 - 150 * z, z]; } else { u = Math.min(W / 1440, H / 860); C = u * 1.42; Y = H * .665; x0 = -60 * u; x1 = W * .66; R = Math.round(74 * u); S = [W * .84, H * .555, u * 1.12]; } const k = $('#khanDoi'); k.style.cssText = `left:0;width:${x1 + 10}px;top:${Y - R - 10}px;height:${R * 2 + 20}px`; },
  vao() { chon('tuot'); }, buoc(s, dt) { gio += dt; },
  ve(s) {
    const { c, but, t, nho } = s, [sx, sy, sz] = S, song = tinh ? 0 : 1, m = so.mau, L0 = x1 - x0; let bot = 0, cho = 0;
    if (ca == 'dai') bot = tinh ? .16 : .16 * em((gio - .5) / 1.6); if (ca == 'mau') cho = tinh ? 1 : em((gio - .4) / 1.3);
    if (ca == 'tuot') ho.mo = tinh ? .5 : em(gio / .7) * (1 - em((gio - 1.7) / 2)); else ho.mo = 0;
    const an = ca == 'dai' && (bot > 0 && gio < 4 || tinh); cuu.ve(but, { x: sx, y: sy, u: sz, t, dt: s.dt || 0, tinh, tru: 1.03, lanh: ca == 'mau' ? 1 - cho : 1, mau: m, mo: s.mo, mieng: an ? 'nhai' : cho > .6 ? 'cuoi' : null, mi: cho > .6 ? .5 : undefined, bong: .5 });
    const song2 = (f, d) => Math.sin(f * 5 + t * 1.2 * song) * 5 * u + (d || 0), bang = { R, soi: so.soi, u: C, t }, L = L0 * (1 - bot);
    if (ca == 'mau') {
      /* khăn bị chê trườn lên lưng con cừu, khăn màu khác thế vào */
      const g = [[sx + 4 * sz, sy + 74 * sz], [sx - 6 * sz, sy], [sx - 2 * sz, sy - 90 * sz]], Rb = Math.round(R * (nho ? .9 : 1)), dich = duong(g, 168 * sz), P = f => { const a = [x0 + L0 * f, Y + song2(f)], b = dich(1 - f), q = em(kep(cho * 1.7 - (1 - f) * .7)); return [tron(a[0], b[0], q), tron(a[1], b[1], q) - Math.sin(q * 3.14) * 250 * u]; };
      const d = Array.from({ length: 49 }, (_, i) => P(i / 48)), Lm = d.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - d[i][0], p[1] - d[i][1]), 0), Pd = duong(d, Lm, 0);
      const moi = THE[m]; if (cho > .5) { const v = em((cho - .5) * 2); but.khan({ ...bang, mau: moi, P: f => [x0 + L0 * f - (1 - v) * L0, Y + song2(f)], L: L0 }); }
      but.khan({ ...bang, mau: m, P: Pd, L: Lm, tua: [0, cho < .7 ? 1 : 0], bong: [4, 8] }); if (cho > .7) but.tua([sx + 4 * sz, sy + 76 * sz], 1.57, Rb, m, C * .8, t, 0);
    } else {
      but.khan({ ...bang, mau: m, P: f => [x0 + L * f, Y + song2(f)], L, tua: [0, 1], ho });
      if (ca == 'tuot' && ho.mo > .02) { /* cây kim móc leo ngược lên từng nấc */ const n = L / (9.2 * C * (so.soi == 'to' ? 1.65 : 1)), q = ho.f + ho.mo * 17 / (so.soi == 'to' ? 1.65 : 1) / n, p = [x0 + L * kep(q), Y + song2(q) + ho.y * R], va = gio > 1.7 || tinh; if (va) this.kim(c, p, u * (nho ? .8 : 1.25), Math.sin(gio * 16) * .12 * song); }
      if (bot > .001 && gio < 5 || ca == 'dai' && tinh) { const e = [x0 + L, Y + song2(1)], b = [sx - 146 * sz, sy], p = new Path2D(); p.moveTo(e[0] + 6 * u, e[1]); const w = [(b[0] - e[0]), (b[1] - e[1])]; for (let i = 1; i <= 9; i++) { const f = i / 9, l = (i % 2 ? 1 : -1) * 16 * u * (1 - f * .6); p.quadraticCurveTo(e[0] + w[0] * (f - .055) + l * .4, e[1] + w[1] * (f - .055) + l + 60 * u * Math.sin(f * 3.14), e[0] + w[0] * f, e[1] + w[1] * f + 60 * u * Math.sin(f * 3.14)); } but.soiLen(p, m, 5 * u); }
    }
    s.datNoi(sx - 100 * sz, sy - 156 * sz);
  },
  kim(c, p, z, g) { c.save(); c.translate(...p); c.rotate(-.7 + g); c.scale(z, z); const h = c.createLinearGradient(0, -5, 0, 6); h.addColorStop(0, '#fff'); h.addColorStop(.4, '#c9d0de'); h.addColorStop(1, '#6d7690'); c.shadowColor = 'rgba(30,8,30,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 6; c.strokeStyle = h; c.lineWidth = 6.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 0); c.lineTo(8, 0); c.quadraticCurveTo(-4, 0, -4, 7); c.quadraticCurveTo(-3, 11, 4, 11); c.stroke(); c.strokeStyle = '#ffc93c'; c.lineWidth = 15; c.beginPath(); c.moveTo(128, 0); c.lineTo(196, 0); c.stroke(); c.restore(); },
});
$('#chuyen').addEventListener('click', e => { if (e.target.matches('input')) chon(e.target.value); });
keo($('#khanDoi'), canh, { nhan(x, y) { chon('tuot', { f: kep((x - x0) / (x1 - x0), .06, .72), y: kep((y - Y) / R, -.62, .62) }); canh.noi('Chọc chi cho thủng vậy?'); return false; }, di() {} });
canh.noi(NOI.tuot); $('#loiDoi').textContent = CHU.tuot; theoDoi(() => { $('#doi-tra').classList.toggle('xanh', NEN_XANH.includes(so.mau)); if (ca == 'mau') $('#loiDoi').textContent = CHU.mau(); if (tinh) canh.veLai(); });
