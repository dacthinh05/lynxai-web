/* Phiếu đặt khăn: mọi con số đều lấy từ cùng một cái khăn đang chọn ở trên. */
import { MAU, SOI, BOT, GUI, NGAN, DAI, tien, tinh as cong, soVong, soNgay, ngayXong, donHang, so, theoDoi, doiSo } from './tiem.js';
import { kep, em, veCuon } from './len.js';
import { Canh, $, tinh, dan } from './canh.js';
import { Cuu } from './cuu.js';
import { truiCua } from './man-dau.js';
const cuu = new Cuu(), LOI = [[90, 'Có nhiêu đó à? Lấy dài thêm đi.'], [150, 'Thêm chút nữa, còn nóng lắm.'], [200, 'Rồi, thoáng được cái lưng.'], [DAI, 'Mát rồi. Cảm ơn chị nghen.']];
let u, S, Q, cm = so.cm, dung = false;
const canh = new Canh('#phieu', {
  dat(s) { const { W, H, nho } = s; if (nho) { u = Math.min(W / 420, H / 860); const z = Math.min(.48, W / 780); S = [W - 10 - 165 * z, 88, z]; Q = [W * .2, H * .215, u]; } else { u = Math.min(W / 1440, H / 860); S = [W * .245, H * .615, u * 1.3]; Q = [W * .455, H * .81, u]; } },
  buoc(s, dt) { cm = tinh ? so.cm : dan(cm, so.cm, 7, dt); },
  ve(s) {
    const { c, but, t, nho } = s, tru = truiCua(cm), nong = 1 - em(tru * 1.15), z = S[2], r = (nho ? 19 : 30 + cm * .17) * u, a = [S[0] + (128 - tru * 190) * z, S[1] + 40 * z];
    cuu.ve(but, { x: S[0], y: S[1], u: z, t, dt: s.dt || 0, tinh, tru, phong: .02 + .98 * (1 - em(tru)), lanh: 0, mau: so.mau, mo: s.mo, ao: ['do', 'nghe', 'reu', 'hong', 'kem'], mieng: nong > .5 ? 'o' : 'cuoi', mi: nong > .5 ? .25 : .5, nong });
    if (!nho) { const g = c.createRadialGradient(Q[0], 0, 4, Q[0], 0, r * 1.3); g.addColorStop(0, 'rgba(28,14,66,.55)'); g.addColorStop(1, 'rgba(28,14,66,0)'); c.save(); c.translate(0, Q[1] + r * .95); c.scale(1, .18); c.fillStyle = g; c.fillRect(Q[0] - r * 1.4, -r * 1.4, r * 2.8, r * 2.8); c.restore(); const p = new Path2D(); p.moveTo(...a); p.bezierCurveTo(a[0] + 40 * u, a[1] + 210 * u, Q[0] - 150 * u, Q[1] + r * 1.1, Q[0] - r * .5, Q[1] + r * .72); but.soiLen(p, so.mau, 5.2 * u, -cm * 5); but.cuon(Q[0], Q[1], r, so.mau); }
    if (nho) s.datNoi(S[0] - 226 * z, 138, true); else s.datNoi(S[0] - 96 * z, S[1] - 160 * z);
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
