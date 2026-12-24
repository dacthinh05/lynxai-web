/* Mấy ngày thì có: kéo qua từng ngày, khăn dài thêm trên que. Bấm hối thì tuột mũi. */
import { SOI, so, soNgay, ngayXong, theoDoi } from './tiem.js';
import { kep, em } from './len.js';
import { Canh, $, tinh, dan } from './canh.js';
import { Cuu } from './cuu.js';
const cuu = new Cuu(), HOI = ['Hối vậy tuột mũi à.', 'Đó, tuột thiệt rồi.', 'Hối nữa là có vớ đó, chớ không có khăn.'];
let u, x, y, R, cao, S, ngay = 0, dich = 0, tuot = 0, tuotDich = 0, lan = 0, tu = false;
const xong = () => { const n = soNgay(so.cm, so.soi); return n.tong; };
function ghi() { const n = soNgay(so.cm, so.soi), d = Math.round(dich * 10) / 10, dai = Math.round(kep(dich / n.dan) * so.cm); $('#keoNgay').max = n.tong; $('#keoNgay').value = dich; $('#keoNgay').setAttribute('aria-valuetext', `Ngày ${Math.ceil(d) || 1}, đan được ${dai} phân`); $('#ngayNao').textContent = d >= n.tong ? 'Xong rồi' : d > n.dan ? 'Giặt, phơi' : `Ngày ${Math.max(1, Math.ceil(d))}`; $('#ngayDai').textContent = d >= n.tong ? `${so.cm} phân, khô rồi` : d > n.dan ? `${so.cm} phân, đang ráo nước` : `đan được ${dai} trên ${so.cm} phân`; const x = ngayXong(so); $('#ngayXong').textContent = `${x[0].toUpperCase()}${x.slice(1)} có khăn`; $('#ngayTinh').textContent = `Khăn ${so.cm} phân ${SOI[so.soi][0]}: đan ${n.dan} ngày, thêm một ngày giặt với phơi.`; if (tinh) canh?.veLai(); }
const canh = new Canh('#ngay', {
  dat(s) { const { W, H, nho } = s; if (nho) { u = Math.min(W / 420, H / 860); x = W * .27; y = s.tren + 34; R = Math.round(38 * u); cao = s.duoi - y - 58; const z = Math.min(.66, (s.duoi - s.tren - 66) / 312); S = [W - 8 - 165 * z, s.duoi - 156 * z, z]; } else { u = Math.min(W / 1440, H / 860); x = W * .57; y = H * .135; R = Math.round(56 * u); cao = H * .73; S = [W * .835, H * .765, u * 1.02]; } },
  vao() { dich = tinh ? xong() : 0; tu = !tinh; ghi(); },
  buoc(s, dt) { if (tu) { dich = Math.min(xong(), dich + dt * 1.6); ghi(); if (dich >= xong()) { tu = false; canh.noi('Xong rồi đó. Tui trụi luôn rồi đó.'); } } ngay = tinh ? dich : dan(ngay, dich, 9, dt); tuot = dan(tuot, tuotDich, tuotDich ? 9 : 1.1, dt); if (tuot > .95) tuotDich = 0; },
  ve(s) {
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
