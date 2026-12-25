/* Mấy ngày thì có: kéo qua từng ngày, khăn dài thêm trên que. Bấm hối thì tuột mũi. */
import { SOI, so, soNgay, ngayXong, theoDoi } from './tiem.js';
import { kep, em, PI } from './len.js';
import { Canh, $, tinh, dan } from './canh.js';
import { Cuu } from './cuu.js';
import { ConCuu, KhoiTho, coKhoi, phong } from './dan-cuu.js';
import { DANG } from './dang-cuu.js';
import { tamGo, dan_, bongSan } from './do-vat.js';
const cuu = new Cuu(), HOI = ['Hối vậy tuột mũi à.', 'Đó, tuột thiệt rồi.', 'Hối nữa là có vớ đó, chớ không có khăn.'];
const con = new ConCuu({ vt: .62, hay: ['khach', 'len', 'nhai', 'len', 'tro'] }), hoi = new KhoiTho();
let san = 0, go = null, xt = 0, xp = 0, buon = 0, gat = 0, u, x, y, R, cao, S, ngay = 0, dich = 0, tuot = 0, tuotDich = 0, lan = 0, tu = false;
const xong = () => { const n = soNgay(so.cm, so.soi); return n.tong; };
function ghi() { const n = soNgay(so.cm, so.soi), d = Math.round(dich * 10) / 10, dai = Math.round(kep(dich / n.dan) * so.cm); $('#keoNgay').max = n.tong; $('#keoNgay').value = dich; $('#keoNgay').setAttribute('aria-valuetext', `Ngày ${Math.ceil(d) || 1}, đan được ${dai} phân`); $('#ngayNao').textContent = d >= n.tong ? 'Xong rồi' : d > n.dan ? 'Giặt, phơi' : `Ngày ${Math.max(1, Math.ceil(d))}`; $('#ngayDai').textContent = d >= n.tong ? `${so.cm} phân, khô rồi` : d > n.dan ? `${so.cm} phân, đang ráo nước` : `đan được ${dai} trên ${so.cm} phân`; const x = ngayXong(so); $('#ngayXong').textContent = `${x[0].toUpperCase()}${x.slice(1)} có khăn`; $('#ngayTinh').textContent = `Khăn ${so.cm} phân ${SOI[so.soi][0]}: đan ${n.dan} ngày, thêm một ngày giặt với phơi.`; if (tinh) canh?.veLai(); }
const canh = new Canh('#ngay', {
  dat(s) { const { W, H, nho } = s; if (nho) { u = Math.min(W / 420, H / 860); x = W * .27; y = s.tren + 34; R = Math.round(38 * u); cao = s.duoi - y - 58; const z = Math.min(.66, (s.duoi - s.tren - 66) / 312); S = [W - 8 - 165 * z, s.duoi - 156 * z, z]; } else { u = Math.min(W / 1440, H / 860); x = W * .57; y = H * .135; R = Math.round(56 * u); cao = H * .73; S = [W * .835, H * .765, u * 1.02]; }
    if (!coKhoi()) return; const q = nho ? .8 * u : u; san = nho ? s.duoi - 30 : H * .895; if (nho) cao = Math.min(cao, san - y - 26); con.nhin(nho ? .95 : .62); const z = nho ? Math.min((W * .56) / 262, (san - s.tren - 60) / 250) : u * 1.36; con.dat(nho ? W - 12 - 118 * z : W * .855, san - 152 * z, z); con.san(tinh); con.buoc(s, .001, { dang: DANG.nam, tinh: true });
    /* cái giá gỗ: hai chân đứng trên sàn, thanh ngang trên cùng, que đan treo bằng hai vòng dây */
    xt = nho ? x - R - 58 * u : x - R - 122 * u; xp = nho ? x + R + 62 * u : x + R + 100 * u; if (xt < 8) xt = 8; const w = 15 * q, len = y - 34 * q; go = { q, w, tren: len, tru: tamGo(s.D, w, san - len, { doc: true, tron: true, giong: 5 }), thanh: tamGo(s.D, xp - xt + 34 * q, 13 * q, { tron: true, giong: 9 }), de: tamGo(s.D, 74 * q, 12 * q, { tron: true, giong: 2, bo: 4 * q }) };
  },
  nha() { if (go) for (const a of [go.tru, go.thanh, go.de]) a.width = 0; go = null; },
  vao() { dich = tinh ? xong() : 0; tu = !tinh; ghi(); },
  buoc(s, dt) { if (tu) { dich = Math.min(xong(), dich + dt * 1.6); ghi(); if (dich >= xong()) { tu = false; canh.noi('Xong rồi đó. Tui trụi luôn rồi đó.'); } } ngay = tinh ? dich : dan(ngay, dich, 9, dt); tuot = dan(tuot, tuotDich, tuotDich ? 9 : 1.1, dt); if (tuot > .95) tuotDich = 0;
    if (!coKhoi()) return; const n = soNgay(so.cm, so.soi), phan = kep(ngay / n.dan), YV = Math.PI / 2 - con.d.vt, giuc = tuotDich || tuot > .12, ngu = !tu && phan > .2 && phan < 1; buon = dan(buon, ngu && !giuc ? 1 : 0, giuc ? 14 : .5, dt);
    /* gật gù: đầu rớt từ từ, rồi giật mình ngẩng lên một chút */
    gat = ngu ? (gat + dt / 4.6) % 1 : 0; const g = buon * (gat < .82 ? em(gat / .82) : 1 - em((gat - .82) / .06));
    con.buoc(s, dt, { dang: DANG.nam, trui: .5 + phan * .5, lanh: tu || phan >= 1 ? em(phan) * .9 : .1, tinh, bo: giuc ? { y: .10 * em(tuot * 2), x: .05 * em(tuot * 2), ngua: -.10 * em(tuot * 2) } : {},
      rieng: giuc ? { huong: [YV - .1, -.10, -.12], ngo: [-.1, .1, 6], mi: 1.25, mieng: [-.32, .06], tai: -.35 } : buon > .25 ? { huong: [YV - .28, g * .62, .10 + g * .14], ngo: [-.3, -.5, 6], mi: .30 - g * .62, hip: buon * .5, tai: .2 + g * .4, mieng: [.06, 0] } : null }); if (!tinh) hoi.buoc(dt, con, phan >= 1 ? 1 : 0);
  },
  ve(s) { if (coKhoi()) this.veKhoi(s); else this.vePhang(s); },
  veKhoi(s) {
    const { c, but, t, nho, D } = s, n = soNgay(so.cm, so.soi), phan = kep(ngay / n.dan), song = tinh ? 0 : 1, k = cao / Math.max(so.cm, 170), L = Math.max(18 * u, so.cm * phan * k - tuot * 14 * u), dangDan = Math.abs(dich - ngay) > .02 && phan < 1, lac = Math.sin(t * 1.3) * 4 * u * song, { q, w } = go; phong(s, '14,8,50', san - 36 * u, { sang: .13, toi: .42, x: .7 });
    /* giá gỗ */
    for (const X of [xt, xp]) { bongSan(c, X + 26 * q, san + 5 * q, 74 * q, 10 * q, .6, '10,6,36'); dan_(c, go.tru, D, X - w / 2, go.tren); dan_(c, go.de, D, X - 37 * q, san - 8 * q); } dan_(c, go.thanh, D, xt - 17 * q, go.tren - 5 * q); bongSan(c, x + 14 * u, san + 4 * u, R * 1.5, 9 * u, .5 * kep(L / cao), '10,6,36');
    /* que treo bằng hai vòng dây */
    const dq = R * 1.5 + (nho ? 52 : 74) * u, xd = [xt + (nho ? 14 : 26) * q, xp - (nho ? 14 : 26) * q]; const day = truoc => { c.strokeStyle = truoc ? '#f3dfb4' : '#a98f62'; c.lineWidth = 2.6 * q; for (const X of xd) { c.beginPath(); c.ellipse(X, (go.tren + y) / 2 + 2 * q, 5 * q, (y - go.tren) / 2 + 9 * q, 0, truoc ? -PI / 2 : PI / 2, truoc ? PI / 2 : PI * 1.5); c.stroke(); } }; day(false);
    but.khan({ P: f => [x + lac * f * f, y + L * f], L, R, mau: so.mau, soi: so.soi, u, t, lat: true, bong: [9, 6], ho: { f: .015, y: .24, mo: tuot } });
    const d = dangDan ? Math.sin(t * 26) * .05 * song : 0; but.que(x + R * .5, y, dq, u * (nho ? .8 : 1), [-3.10 + d]); but.que(x - R * .5, y, dq, u * (nho ? .8 : 1), [-.04 - d]); but.vongQue(x, y + 2 * u, R, so.mau, u * .9, true); day(true);
    c.font = `600 ${nho ? 13 : Math.max(15, 16 * u)}px Gra`; c.textBaseline = 'middle'; c.textAlign = 'right'; for (let i = 1; i <= n.dan; i++) { const Y = y + so.cm * k * i / n.dan, co = ngay >= i - .02; c.globalAlpha = co ? 1 : .62; c.fillStyle = '#fff3dc'; c.fillRect(x - R - 27 * u, Y - 1.5, 18 * u, 3); c.fillText(nho ? i : `Ngày ${i}`, x - R - 34 * u, Y); } c.globalAlpha = 1;
    /* con cừu nằm trước cái giá, sợi len từ lưng nó lên que */
    const tru = .5 + phan * .53, kieu = { tru, mau: so.mau }; con.bong(c, { mau: '10,6,36', a: .72, rx: 178, ry: 30, x: 26, chan: false }); con.ve(s, kieu);
    if (tru < 1) { const a = con.rut(tru, s.dt || (tinh ? 1 : 0)), dau = [x + R + 8 * u, y + 5 * u], p = new Path2D(), cang = dangDan ? .4 : 1; p.moveTo(a[0], a[1]); p.bezierCurveTo(nho ? a[0] - 10 * u : Math.min(a[0], xp + 40 * u), a[1] - 130 * u, dau[0] + (nho ? 70 : 78) * u, dau[1] + (nho ? 120 : 330) * u * cang, ...dau); but.soiLen(p, so.mau, 5 * (nho ? .8 : u), -ngay * 90, 3 * u); con.ve(s, { ...kieu, phan: 1 }); } hoi.ve(c, con, .4);
    const p = con.dinhDau(); s.datNoi(p[0] - (nho ? 60 : 40) * con.u, p[1] - 12 * con.u);
  },
  vePhang(s) {
    const { c, but, t, nho } = s, n = soNgay(so.cm, so.soi), phan = kep(ngay / n.dan), song = tinh ? 0 : 1, k = cao / Math.max(so.cm, 170), L = Math.max(18 * u, so.cm * phan * k - tuot * 14 * u), dangDan = Math.abs(dich - ngay) > .02 && phan < 1, lac = Math.sin(t * 1.3) * 5 * u * song;
    /* sợi từ mình con cừu lên que, chạy phía sau nó để khỏi vắt ngang mặt */
    const tru = .5 + phan * .53, a = this.neo || [S[0], S[1]], q = new Path2D(), dau = [x + R + 6 * u, y + 3 * u]; q.moveTo(...a); q.bezierCurveTo(a[0] - 40 * u, a[1] - (nho ? 40 : 60) * u, dau[0] + (nho ? 70 : 150) * u, dau[1] + (nho ? 90 : 240) * u, ...dau); but.soiLen(q, so.mau, 5.2 * (nho ? .8 : u), -ngay * 90);
    this.neo = cuu.ve(but, { x: S[0], y: S[1], u: S[2], t, dt: s.dt || 0, tinh, tru, lanh: em(phan) * .9, giat: dangDan ? -4 : 0, mau: so.mau, mo: s.mo, mieng: tuot > .3 ? 'o' : null });
    but.khan({ P: f => [x + lac * f * f, y + L * f], L, R, mau: so.mau, soi: so.soi, u, t, lat: true, ho: { f: .015, y: .24, mo: tuot } });
    const dq = R * 1.5 + (nho ? 52 : 74) * u, d = dangDan ? Math.sin(t * 26) * .09 * song : 0; but.que(x + R * .5, y, dq, u * (nho ? .8 : 1), [-2.98 + d]); but.que(x - R * .5, y, dq, u * (nho ? .8 : 1), [-.18 - d]); but.vongQue(x, y + 2 * u, R, so.mau, u * .9, true);
    /* mốc từng ngày bên hông khăn */
    c.font = `600 ${nho ? 13 : Math.max(15, 16 * u)}px Gra`; c.textBaseline = 'middle'; c.textAlign = 'right'; for (let i = 1; i <= n.dan; i++) { const Y = y + so.cm * k * i / n.dan, co = ngay >= i - .02; c.globalAlpha = co ? 1 : .5; c.fillStyle = '#fff3dc'; c.fillRect(x - R - 30 * u, Y - 1.5, 20 * u, 3); c.fillText(nho ? i : `Ngày ${i}`, x - R - 38 * u, Y); } c.globalAlpha = 1;
    s.datNoi(S[0] - 100 * S[2], S[1] - 156 * S[2]);
  },
});
$('#keoNgay').addEventListener('input', e => { tu = false; dich = +e.target.value; canh.noi(dich >= xong() ? 'Xong rồi đó. Tui trụi luôn rồi đó.' : dich > soNgay(so.cm, so.soi).dan ? 'Khăn thì được phơi nắng. Còn tui?' : 'Từ từ, đan tay mà.'); ghi(); });
$('#hoi').onclick = () => { tuotDich = 1; tuot = Math.max(tuot, .1); canh.noi(HOI[lan++ % 3]); $('#chuNgay').textContent = lan > 1 ? 'Hối mấy cũng nhiêu đó ngày thôi chị. Lên kim là đan từng mũi.' : 'Dạ em đan liền, mà đan ẩu thì chị mang mùa này hư mùa này.'; if (tinh) canh.veLai(); };
canh.noi('Bộ đan từ tui thiệt hả?'); theoDoi((s, cu) => { if (cu.cm || !canh.daVao) { if (canh.daVao && !tu) dich = xong(); ghi(); } });
