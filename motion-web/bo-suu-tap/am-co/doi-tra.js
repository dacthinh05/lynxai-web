/* Không ưng thì sao: ba chuyện hay gặp, chuyện nào tiệm làm gì thì cho coi luôn trên cái khăn. */
import { MAU, so, tien, giaKhan, theoDoi } from './tiem.js';
import { kep, em, tron, duong } from './len.js';
import { Canh, $, tinh, keo, dan } from './canh.js';
import { Cuu } from './cuu.js';
import { ConCuu, KhoiTho, coKhoi, phong } from './dan-cuu.js';
import { tamGo, dan_, bongSan } from './do-vat.js';
const cuu = new Cuu(), CHU = { tuot: 'Đem lại đây, tiệm móc lên cho. Trong một năm thì khỏi tính tiền.', dai: 'Dài quá thì tiệm tháo bớt cho một lần, không tính tiền. Muốn dài thêm thì tính tiền phần thêm.', mau: () => `Trong bảy ngày mà chưa giặt thì tiệm nhận lại, trả 70%. Khăn này là ${tien(Math.round(giaKhan(so) * .7))}.` }, NOI = { tuot: 'Không phải tui cắn đâu.', dai: 'Phần dư cho tui nghen.', mau: 'Khách chê hả? Đưa đây.' };
/* khăn thế vào khi khách chê màu; hai màu len này đều phải nổi trên nền đang dùng */
const THE = { kem: 'nghe', nghe: 'reu', reu: 'kem', do: 'nghe', hong: 'kem' }, NEN_XANH = ['do', 'hong'];
const con = new ConCuu({ vt: .42, hay: ['khach', 'tro', 'len', 'xa', 'nhai'] }), hoi = new KhoiTho();
let san = 0, bg = null, can = 0, u, C, Y, x0, x1, R, S, ca = 'tuot', gio = 9, ho = { f: .4, y: 0, mo: 0 };
/* mỗi chuyện là một đoạn diễn theo giờ "gio" tính bằng giây */
function chon(m, cho) { ca = m; gio = tinh ? 9 : 0; if (cho) ho = { ...cho, mo: 0 }; $(`#chuyen [value=${m}]`).checked = true; $('#loiDoi').textContent = typeof CHU[m] == 'function' ? CHU[m]() : CHU[m]; canh.noi(NOI[m]); if (tinh) canh.veLai(); }
const canh = new Canh('#doi-tra', {
  dat(s) { const { W, H, nho } = s; if (nho) { u = Math.min(W / 420, H / 860); C = u * .8; R = Math.round(40 * u); Y = s.duoi - R - 26; x0 = -30; x1 = W * .9; const z = Math.min(W / 440, (Y - R - s.tren - 44) / 306); S = [W * .5 + 35 * z, Y - R + 6 - 150 * z, z]; } else { u = Math.min(W / 1440, H / 860); C = u * 1.42; Y = H * .665; x0 = -60 * u; x1 = W * .66; R = Math.round(74 * u); S = [W * .84, H * .555, u * 1.12]; } const k = $('#khanDoi'); bg = null; if (coKhoi()) this.sapKhoi(s); k.style.cssText = `left:0;width:${x1 + 10}px;top:${Y - R - 10}px;height:${R * 2 + 20}px`; },
  vao() { chon('tuot'); if (coKhoi() && !tinh) con.d.datCho(can); },
  nha() { if (bg) for (const a of [bg.mat, bg.canh, bg.chan]) a.width = 0; bg = null; },
  buoc(s, dt) {
    gio += dt; if (!coKhoi()) return; const M = con.vao([x1, Y]), an = ca == 'dai' && gio > .3 && gio < 7.5, nhan = ca == 'mau' ? em((gio - 1.2) / .6) : 0, w = s.t;
    /* rón rén đi vô, nghe tới tên thì khựng lại; được khăn thì đứng khoe */
    con.buoc(s, dt, { trui: 1, lanh: 1 - nhan, tinh, di: ca == 'dai' && gio < 7.5 ? -.10 : 0, nhanh: .55, cao: .24, bo: { x: 0, y: 0, ny: an ? -.06 : 0 },
      rieng: an ? { huong: [.55 + Math.sin(w * 1.1) * .05, .30, 0], ngo: [M[0], -M[1], 2], mi: .3, nhai: true, mieng: [.1, .015] } : ca == 'mau' && gio > 1.6 && gio < 6 ? { huong: [1.95 + Math.sin(w * .9) * .1, .10, .16], ngo: [.6, .5, 2], mi: .30, hip: .9, mieng: [.28, 0], tai: .3 } : ca == 'mau' && gio < 1.6 ? { huong: [.6, -.12, 0], ngo: [M[0], -M[1] + 1.5, 2], mi: 1.0, mieng: [.1, 0] } : ca == 'tuot' && gio < 4.4 && gio > .5 ? { huong: [gio < 2.4 ? .5 : 1.25, gio < 2.4 ? .26 : .04, gio < 2.4 ? 0 : .12], ngo: gio < 2.4 ? [M[0], -M[1], 2] : [.1, .3, 5], mi: gio < 2.4 ? .95 : .62, mieng: [gio < 2.4 ? -.2 : .2, 0] } : null }); if (!tinh) hoi.buoc(dt, con, 1 - nhan);
  },
  ve(s) { if (coKhoi()) this.veKhoi(s); else this.vePhang(s); },
  /* sắp chỗ: cái ghế dài kê khăn bên trái, con cừu đứng đất bên phải (màn hẹp thì đứng sau ghế) */
  sapKhoi(s) {
    const { W, H, nho, D } = s, q = nho ? u : u * 1.1, z = nho ? Math.min(W / 400, (Y - R - s.tren - 14) / 248) : u * 1.46; san = nho ? Y - R + 26 * u : H * .90; con.dat(nho ? W * .47 : W * .835, san - 152 * z, z, nho); can = 1.5; con.san(tinh);
    const cao = R + 16 * q, xr = nho ? W + 20 : x1 + 58 * u; bg = { xr, tren: Y - R * .74, duoi: Y + R + 8 * q, day: 20 * q, mat: tamGo(D, xr + 20, R * 1.74 + 8 * q, { giong: 31 }), canh: tamGo(D, xr + 20, 20 * q, { mau: 'sam', giong: 4 }), chan: tamGo(D, 26 * q, Math.max(10, (nho ? H : H * .93) - Y - R - 20 * q), { doc: true, tron: true, giong: 8 }), w: 26 * q, cao };
  },
  veKhoi(s) {
    const { c, but, t, nho, H, W, D } = s, m = so.mau, song = tinh ? 0 : 1, z = con.u, L0 = x1 - x0; if (!bg) this.sapKhoi(s); let bot = 0, cho = 0;
    if (ca == 'dai') bot = tinh ? .16 : .16 * em((gio - .5) / 2.2); if (ca == 'mau') cho = tinh ? 1 : em((gio - .3) / 1.7); ho.mo = ca == 'tuot' ? tinh ? .5 : em(gio / .7) * (1 - em((gio - 1.7) / 2)) : 0;
    phong(s, $('#doi-tra').classList.contains('xanh') ? '8,22,60' : '70,8,20', nho ? san - 26 * z : H * .84, { sang: .20, toi: .40, x: .75 });
    const kieu = { mau: m, tru: 1.03 }, cuu3 = () => { con.bong(c, { mau: '34,6,24', a: .62, rx: 175, ry: 30, x: 28 }); con.ve(s, kieu); hoi.ve(c, con, .3); };
    const ghe = () => { if (!nho) { const d = H * .93; for (const X of [40 * u, bg.xr - 78 * u]) { bongSan(c, X + 40 * u, d, 90 * u, 11 * u, .5, '34,6,24'); dan_(c, bg.chan, D, X, bg.duoi + bg.day - 2); } bongSan(c, bg.xr * .5, d + 4 * u, bg.xr * .55, 16 * u, .34, '34,6,24'); }
      dan_(c, bg.mat, D, 0 - 20, bg.tren); let g = c.createLinearGradient(0, bg.tren, 0, bg.duoi); g.addColorStop(0, 'rgba(255,238,206,.30)'); g.addColorStop(1, 'rgba(60,20,20,.10)'); c.fillStyle = g; c.fillRect(0, bg.tren, bg.xr, bg.duoi - bg.tren); dan_(c, bg.canh, D, -20, bg.duoi); c.fillStyle = 'rgba(255,240,212,.65)'; c.fillRect(0, bg.duoi - .5, bg.xr, 2 * u); g = c.createLinearGradient(0, bg.duoi + bg.day, 0, bg.duoi + bg.day + 34 * u); g.addColorStop(0, 'rgba(34,6,24,.34)'); g.addColorStop(1, 'rgba(34,6,24,0)'); c.fillStyle = g; c.fillRect(0, bg.duoi + bg.day, bg.xr - 4 * u, 34 * u); };
    if (nho) { cuu3(); ghe(); } else ghe();
    const nam = f => Math.sin(f * 4.4 + .6) * 4 * u, bang = { R, soi: so.soi, u: C, t: 0, bong: [2, 5] }, L = L0 * (1 - bot);
    if (ca == 'mau') {
      /* khăn bị chê vắt lên lưng nó: nửa bên kia khuất sau lưng, nửa bên này thả xuống hông */
      const day_ = [.8, .68, .56, .44].map(q => con.da(13, q, .09)), dinh = con.da(13, .93, .10), Rb = Math.round((nho ? 27 : 26) * z), cong = [[tron(dinh[0], day_[0][0], .82), dinh[1] - 3 * z], ...day_.map((p, i) => [tron(p[0], day_[0][0], .6) + i * 2 * z, p[1]])], cuoi = cong.at(-1); cong.push([cuoi[0] + 2 * z, cuoi[1] + 34 * z]); const Lb = 124 * z, V = duong(cong, Lb), moi = THE[m];
      if (cho > .45) { const v = em((cho - .45) / .55); but.khan({ ...bang, mau: moi, P: f => [x0 + L0 * f - (1 - v) * L0, Y + nam(f)], L: L0 }); }
      if (!nho) {
        /* khăn trườn khỏi mặt bàn, chui sau lưng con cừu, trèo qua sống lưng rồi thả đầu xuống hông bên này. Không đi ngang mặt nó. */
        const T = [...Array.from({ length: 25 }, (_, i) => [x0 + L0 * i / 24, Y + nam(i / 24)]), [tron(x1, dinh[0], .5), Y + 6 * u], [dinh[0] - 34 * z, Y - 4 * z], [dinh[0] - 5 * z, tron(Y, dinh[1], .5)], [dinh[0], dinh[1] + 5 * z]], dai = d => d.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - d[i][0], p[1] - d[i][1]), 0), Ls = dai(T), sau = duong(T, Ls, 0), V2 = duong(cong, Lb, 0);
        const dau = L0 + (Ls + Lb - L0) * em(cho * 1.15), duoi = (Ls - 20 * z) * em(cho * 1.25), h = Math.min(dau, Ls), Ln = h - duoi, qua = dau - Ls, hep = Math.round(tron(R, Rb, em(cho * 1.5)) / 3) * 3;
        if (Ln > 4) but.khan({ ...bang, mau: m, R: hep, P: f => sau((duoi + Ln * f) / Ls), L: Ln, tua: [0, qua > 0 ? 0 : 1], bong: [4, 8] });
        cuu3(); if (qua > 4) but.khan({ ...bang, mau: m, R: Rb, u: z * .62, P: f => V2(f * qua / Lb), L: qua, tua: [0, 1], bong: [4, 4], t: t * song }); if (cho > .6) con.ve(s, { ...kieu, phan: 1 });
      } else {
      const P = f => { const a = [x0 + L0 * f, Y + nam(f)], b = V(1 - f), q = em(kep(cho * 1.9 - (1 - f) * .9)); return [tron(a[0], b[0], q), tron(a[1], b[1], q) - Math.sin(q * 3.14) * 30 * u]; }, d = Array.from({ length: 49 }, (_, i) => P(i / 48)), Lm = d.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - d[i][0], p[1] - d[i][1]), 0);
      if (cho < .985) but.khan({ ...bang, mau: m, R: Math.round(tron(R, Rb, em(cho * 1.4) * .999 + .001) / 3) * 3, u: tron(C, z * .62, 0), P: duong(d, Lm, 0), L: Lm, tua: [0, 1], bong: [4, 8] }); else but.khan({ ...bang, mau: m, R: Rb, u: z * .62, P: V, L: Lb, tua: [0, 1], bong: [4, 4], t: t * song }); if (cho > .6) con.ve(s, { ...kieu, phan: 1 }); }
    } else {
      but.khan({ ...bang, mau: m, P: f => [x0 + L * f, Y + nam(f)], L, tua: [0, 1], ho }); if (!nho) cuu3();
      if (ca == 'tuot' && ho.mo > .02) { const hs = so.soi == 'to' ? 1.65 : 1, n = L / (9.2 * C * hs), q = ho.f + ho.mo * 17 / hs / n; if (gio > 1.7 || tinh) this.kim(c, [x0 + L * kep(q), Y + nam(q) + ho.y * R], u * (nho ? .8 : 1.25), Math.sin(gio * 16) * .12 * song); }
      /* sợi tháo ra chạy từ mép khăn vô miệng nó, võng xuống theo sức nặng */
      if (ca == 'dai' && (gio > .4 && gio < 7.5 || tinh)) { const e = [x0 + L + 4 * u, Y + R * .3], b = con.mom(), p = new Path2D(), rut = Math.sin(gio * 9) * .5 + .5; p.moveTo(...e); const vx = b[0] - e[0], vy = b[1] - e[1], vo = (34 + 22 * rut) * u; for (let i = 1; i <= 40; i++) { const f = i / 40, quan = Math.sin(f * 46 + gio * 7 * song) * 6 * u * (1 - f) ** .7 * Math.min(1, f * 8); p.lineTo(e[0] + vx * f + quan * .4, e[1] + vy * f + Math.sin(f * 3.14) * vo + quan); } but.soiLen(p, m, 5 * u, -gio * 60 * song, 3 * u); }
    }
    const p = con.dinhDau(); s.datNoi(p[0] + (nho ? 30 : -90) * z, p[1] - 12 * z, nho);
  },
  vePhang(s) {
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
