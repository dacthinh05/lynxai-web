/* Phiếu đặt khăn: mọi con số đều lấy từ cùng một cái khăn đang chọn ở trên. */
import { MAU, SOI, BOT, GUI, NGAN, DAI, tien, tinh as cong, soVong, soNgay, ngayXong, donHang, so, theoDoi, doiSo } from './tiem.js';
import { kep, em, veCuon } from './len.js';
import { Canh, $, tinh, dan } from './canh.js';
import { Cuu } from './cuu.js';
import { ConCuu, coKhoi } from './dan-cuu.js';
import { veGo, buiCo } from './doi-co.js';
import { bongSan } from './do-vat.js';
import { truiCua } from './man-dau.js';
const cuu = new Cuu(), LOI = [[90, 'Có nhiêu đó à? Lấy dài thêm đi.'], [150, 'Thêm chút nữa, còn nóng lắm.'], [200, 'Rồi, thoáng được cái lưng.'], [DAI, 'Mát rồi. Cảm ơn chị nghen.']];
const con = new ConCuu({ vt: .48, hay: ['khach', 'xa', 'nhai', 'tro', 'len'] }), nenCo = document.createElement('canvas'); nenCo.className = 'go'; nenCo.setAttribute('aria-hidden', 'true'); $('#phieu').prepend(nenCo);
let san = 0, xc = -1e4, lan = 0, gio = tinh ? 99 : 0, daVao = tinh, xuatPhat = 2.1, bui = null, u, S, Q, cm = so.cm, dung = false;
/* màn hẹp chia hai tầng: tiêu đề và bong bóng nằm trên vạch TREN, con cừu đi bên dưới */
const TREN = 72;
const canh = new Canh('#phieu', {
  dat(s) { const { W, H, nho } = s; if (nho) { u = Math.min(W / 420, H / 860); const z = Math.min(.48, W / 780); S = [W - 10 - 165 * z, TREN + 78, z]; Q = [W * .2, H * .215, u]; } else { u = Math.min(W / 1440, H / 860); S = [W * .245, H * .615, u * 1.3]; Q = [W * .455, H * .81, u]; }
    if (!coKhoi()) { nenCo.width = nenCo.height = 0; return; } const z = nho ? Math.min(.5, W / 780) : u * 1.42; san = nho ? TREN + 160 : H * .845; con.dat(nho ? W - 24 - 216 * z : W * .235, san - 152 * z, z, true);
    /* màn hẹp: đi từ mép trái, cả con nằm trong màn ngay từ bước đầu */
    xuatPhat = nho ? kep((con.B[0] - 10 - 172 * z) / (89 * z), 0, 2.8) : 2.1; con.san(tinh); if (!daVao) { con.d.datCho(xuatPhat); con.d.buoc(.001, { tinh, di: xuatPhat }); } veGo(nenCo, { W, H, D: s.D, y: san - 40 * z, u: nho ? .5 : u, sang: W * .3 }); bui = buiCo(s.D, nho ? .5 : u); S = [con.B[0], con.B[1], z];
  },
  vao() { daVao = true; },
  nha() { nenCo.width = nenCo.height = 0; bui?.forEach(a => { a.width = 0; }); bui = null; },
  buoc(s, dt) {
    cm = tinh ? so.cm : dan(cm, so.cm, 7, dt); if (!coKhoi()) return; if (daVao) gio += dt; const tru = truiCua(cm), nong = 1 - em(tru * 1.15), di = gio < 4.2, hich = gio > 3.3 && gio < 4.6 ? Math.sin(kep((gio - 3.3) / 1.3) * Math.PI) : 0, YV = Math.PI / 2 - con.d.vt;
    /* vừa đi vừa ủi cuộn len tới chỗ tờ phiếu, rồi đứng chờ coi khách ghi gì */
    con.buoc(s, dt, { trui: kep(tru), lanh: 0, tinh, di: daVao ? 0 : xuatPhat, nhanh: s.nho ? .9 : .72, cao: .17, bo: { ny: -.05 * hich - (di ? .26 : 0), x: -.06 * hich },
      rieng: di || hich > .05 ? { huong: [.22, .82 + .10 * hich, 0], ngo: [-1.2, -.9, 2], mi: .55, mieng: [.12, 0] } : nong > .5 && s.t % 7 < 4.6 ? { huong: [YV - .25 + Math.sin(s.t * .7) * .3, .04, .06], mi: .24, hip: .4, mieng: [-.04, .05 + .025 * Math.sin(s.t * 11)], tai: .2 } : null });
  },
  ve(s) { if (coKhoi()) this.veKhoi(s); else this.vePhang(s); },
  veKhoi(s) {
    const { c, but, nho, t, D } = s, z = con.u, tru = truiCua(cm), r = (nho ? 42 : 40 + cm * .10) * z, y = san + 8 * z - r, dung = con.B[0] + (nho ? 150 : 196) * z + r * .5; if (gio >= 90) xc = dung; else if (gio < .06) xc = -1e4; if (gio < 4.4) xc = Math.max(xc, Math.min(dung, con.mom()[0] + r * .82)); else xc += (dung - xc) * Math.min(1, (s.dt || 0) * 2.4); const x = xc; lan = (x - con.B[0]) / r;
    con.bong(c, { a: .62, x: -26 }); bongSan(c, x + 10 * z, san + 6 * z, r * 1.35, r * .26, .7, '20,14,54'); con.ve(s, { mau: so.mau, tru: Math.min(tru, 1.03), phong: .02 + .98 * (1 - em(tru)), ao: ['do', 'nghe', 'reu', 'hong', 'kem'] });
    con.d.moc.forEach((m, i) => { const p = con.ra([m.x, -1.55, m.z]), a = bui[i % 3], w = 50 * z, h = 38 * z; if (m.y < .02) c.drawImage(a, p[0] - w / 2, p[1] + 7 * z - h, w, h); });
    /* sợi từ hông dưới mép áo xuống cỏ rồi quấn vô cuộn */
    if (tru < 1) { const a = con.da(10.4, .30, .10), p = new Path2D(), g = san + 4 * z; p.moveTo(a[0], a[1]); p.bezierCurveTo(a[0] + 8 * z, g - 6 * z, a[0] + 40 * z, g + 16 * z, (a[0] + x) / 2, g + 12 * z); p.bezierCurveTo(x - r * 1.6, g + 8 * z, x - r * 1.1, g - 4 * z, x - r * .45, y + r * .80); but.soiLen(p, so.mau, 4.6 * z, -cm * 5, 2 * z); }
    c.save(); c.translate(x, y); c.rotate(lan); but.cuon(0, 0, r, so.mau); c.restore(); const h = c.createRadialGradient(x - r * .35, y - r * .42, r * .1, x, y, r); h.addColorStop(0, 'rgba(255,255,255,.22)'); h.addColorStop(.5, 'rgba(30,14,60,0)'); h.addColorStop(1, 'rgba(30,14,60,.42)'); c.fillStyle = h; c.beginPath(); c.arc(x, y, r * .97, 0, 7); c.fill();
    for (const [d, i] of [[-.7, 0], [.55, 2]]) { const w = 56 * z, k = 42 * z; c.drawImage(bui[i], x + d * r - w / 2, san + 13 * z - k, w, k); }
    const p = con.dinhDau(); if (nho) s.datNoi(s.W - 12, TREN, true); else s.datNoi(p[0] - 150 * z, Math.min(p[1] - 14 * z, con.B[1] - 128 * z));
  },
  vePhang(s) {
    const { c, but, t, nho } = s, tru = truiCua(cm), nong = 1 - em(tru * 1.15), z = S[2], r = (nho ? 19 : 30 + cm * .17) * u, a = [S[0] + (128 - tru * 190) * z, S[1] + 40 * z];
    cuu.ve(but, { x: S[0], y: S[1], u: z, t, dt: s.dt || 0, tinh, tru, phong: .02 + .98 * (1 - em(tru)), lanh: 0, mau: so.mau, mo: s.mo, ao: ['do', 'nghe', 'reu', 'hong', 'kem'], mieng: nong > .5 ? 'o' : 'cuoi', mi: nong > .5 ? .25 : .5, nong });
    if (!nho) { const g = c.createRadialGradient(Q[0], 0, 4, Q[0], 0, r * 1.3); g.addColorStop(0, 'rgba(28,14,66,.55)'); g.addColorStop(1, 'rgba(28,14,66,0)'); c.save(); c.translate(0, Q[1] + r * .95); c.scale(1, .18); c.fillStyle = g; c.fillRect(Q[0] - r * 1.4, -r * 1.4, r * 2.8, r * 2.8); c.restore(); const p = new Path2D(); p.moveTo(...a); p.bezierCurveTo(a[0] + 40 * u, a[1] + 210 * u, Q[0] - 150 * u, Q[1] + r * 1.1, Q[0] - r * .5, Q[1] + r * .72); but.soiLen(p, so.mau, 5.2 * u, -cm * 5); but.cuon(Q[0], Q[1], r, so.mau); }
    if (nho) s.datNoi(s.W - 12, TREN, true); else s.datNoi(S[0] - 96 * z, S[1] - 160 * z);
  },
});
$('#mauPhieu').innerHTML = Object.entries(MAU).map(([m, v]) => `<label><input type="radio" name="mau2" value="${m}"><canvas width="96" height="96"></canvas><span>${v[0]}</span></label>`).join('');
$('#mauPhieu').querySelectorAll('canvas').forEach((k, i) => veCuon(k.getContext('2d'), 48, 45, Object.values(MAU)[i][1]));
$('#mauPhieu').addEventListener('change', e => doiSo({ mau: e.target.value })); $('#soiPhieu').addEventListener('change', e => doiSo({ soi: e.target.value })); $('#nhan').addEventListener('change', e => doiSo({ nhan: e.target.value })); $('#khanCu').addEventListener('change', e => doiSo({ cu: e.target.checked }));
$('#daiPhieu').addEventListener('input', e => { dung = true; doiSo({ cm: +e.target.value }); }); document.querySelectorAll('[data-them]').forEach(b => b.addEventListener('click', () => { dung = true; doiSo({ cm: so.cm + +b.dataset.them }); }));
theoDoi((s, cu) => {
  const k = cong(s), n = soNgay(s.cm, s.soi), v = soVong(s.cm); $(`#mauPhieu [value=${s.mau}]`).checked = $(`#soiPhieu [value=${s.soi}]`).checked = $(`#nhan [value=${s.nhan}]`).checked = true; $('#khanCu').checked = s.cu; $('#daiPhieu').value = s.cm; $('#daiPhieu').setAttribute('aria-valuetext', `${s.cm} phân`); $('#soDai').textContent = `${s.cm} phân`; $('#soVong').textContent = v ? `quàng được ${v} vòng` : 'vắt hờ, chưa đủ một vòng';
  $('#cong').innerHTML = [[`Khăn ${s.cm} phân, ${SOI[s.soi][0]}`, tien(k.khan)], k.bot && ['Bớt khăn cũ', '−' + tien(k.bot)], k.gui && ['Gửi tận nhà', tien(k.gui)]].filter(Boolean).map(q => `<li><span>${q[0]}</span><span>${q[1]}</span></li>`).join(''); $('#tongPhieu').textContent = tien(k.tong); $('#xongNgay').textContent = `Đan ${n.dan} ngày, giặt phơi 1 ngày. Đặt hôm nay thì ${ngayXong(s)} có.`; $('#xong').textContent = ''; $('#chep').textContent = 'Chép đơn';
  if (!cu.cm || cu.cm != s.cm) canh.noi(LOI.find(q => s.cm <= q[0])[1]); if (cu.cu === false && s.cu) canh.noi('Khăn cũ hả? Để đó cho tui.'); if (tinh) canh.veLai();
});
$('#chep').onclick = async () => {
  const chu = donHang(so); let duoc = false; try { await navigator.clipboard.writeText(chu); duoc = true; } catch { const t = document.createElement('textarea'); t.value = chu; t.className = 'an'; document.body.append(t); t.select(); try { duoc = document.execCommand('copy'); } catch { /* máy không cho chép */ } t.remove(); }
  $('#chep').textContent = duoc ? 'Chép rồi' : 'Chép đơn'; $('#xong').textContent = duoc ? 'Đây là trang mẫu nên đơn chưa gửi đi đâu hết.' : 'Máy không cho chép. Chụp màn hình giùm tiệm nghen.'; canh.noi(so.cm < 200 ? 'Chốt rồi hả? Còn cái lưng tui.' : 'Chốt đi, tui đứng yên cho hớt.'); if (tinh) canh.veLai();
};
