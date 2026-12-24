/* Màn đầu: kéo đầu khăn dài tới đâu thì con cừu trụi lông tới đó. */
import { MAU, SOI, NGAN, DAI, tien, giaKhan, soNgay, so, theoDoi, doiSo } from './tiem.js';
import { But, kep, em, PI, pha, veCuon } from './len.js';
import { Canh, $, tinh, keo } from './canh.js';
import { Cuu } from './cuu.js';
const LOI = [[75, 'Khăn em bé hả? Lấy chút mông thôi nghen.'], [105, 'Ủa, sao mát mát.'], [135, 'Ai mở cửa sổ vậy?'], [160, 'Quần này má mua, đừng có nhìn.'], [190, 'Hình như lưng tui hở rồi.'], [220, 'Khăn ai mà dài dữ vậy?'], [239, 'Thôi, chừa cái đầu nghen.'], [999, 'Trụi lủi. Giờ ai đan cho tui?']];
const tay = $('#tay'), chu = $('#chu'), cuu = new Cuu();
let cm = tinh ? so.cm : NGAN, toc = 0, giu = false, daKeo = false, lech = 0, duY = 0, duV = 0, dua = 0, duaV = 0, day = 0, nhuom = 1, mau = so.mau, mauCu = so.mau, B, K, R, k, u, o = [], lx = 0, ly = 0, butChu = null, veChuLan = -1, im = 1.2;
export const truiCua = cm => kep((cm - 48) / (DAI - 48)) * 1.03;

/* Tên tiệm đan bằng mũi chữ V. Đổi màu len thì chữ đan lại từ trái qua phải. */
function datChu(s) {
  const { W, H, D, nho } = s; butChu = new But(chu.getContext('2d'), D); const co = nho ? 5.6 : kep(10.4 * u, 7, 22), hc = co * .84, cot = Math.floor((nho ? (W - 30) * (H < 760 ? .72 : 1) : W * .635) / co), a = Object.assign(document.createElement('canvas'), { width: cot, height: 200 }), g = a.getContext('2d', { willReadFrequently: true }), heso = co / hc; let f = 110;
  do { g.font = `900 ${f}px Glu`; f--; } while (g.measureText('Ấm Cổ').width > cot - 2 && f > 10); g.scale(1, heso); g.font = `900 ${f}px Glu`; g.textBaseline = 'alphabetic'; g.fillText('Ấm Cổ', 1, f * 1.24);
  const d = g.getImageData(0, 0, cot, 200).data, x0 = nho ? 15 : W - cot * co - 20 * u, y0 = nho ? 40 : 34 * u; o = []; for (let y = 0; y < 200; y++) for (let x = 0; x < cot; x++) if (d[(y * cot + x) * 4 + 3] > 118) o.push([x0 + x * co, y0 + y * hc, x / cot, co, hc]);
  /* canvas chữ chỉ to bằng chữ, chừa một mũi cho bóng và viền */
  const xs = o.map(q => q[0]), ys = o.map(q => q[1]); lx = Math.min(...xs) - co; ly = Math.min(...ys) - co; const w = Math.max(...xs) + co * 2.5 - lx, h = Math.max(...ys) + co * 2.5 - ly; chu.width = Math.ceil(w * D); chu.height = Math.ceil(h * D); chu.style.width = chu.width / D + 'px'; chu.style.height = chu.height / D + 'px'; Object.assign(chu.parentElement.style, { left: lx + 'px', top: ly + 'px' }); veChu();
}
function veChu() {
  if (!butChu) return; const { c, D } = butChu; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, chu.width, chu.height); c.setTransform(D, 0, 0, D, -lx * D, -ly * D); c.fillStyle = 'rgba(36,20,80,.42)'; const l = o[0]?.[3] || 10; for (const [x, y, , co, hc] of o) c.fillRect(x - co * .2 + l * .4, y - hc * .1 + l * .67, co * 1.2, hc * 1.3);
  for (const [x, y, f, co, hc] of o) c.drawImage(butChu.mui(f < nhuom ? mau : mauCu, co, hc), x - co * .15, y - hc * .3, co * 1.3, hc * 1.9);
}
const vong = (f, s) => Math.sin(f * PI) * (s.nho ? 9 : 24 * u) * kep(cm / 130, .3, 1) + duY * em(f) + Math.sin(f * 7 - s.t * 9) * kep(Math.abs(toc) * .02, 0, 5) * f;

const canh = new Canh('#doi', {
  dat(s) {
    const { W, H, nho } = s, gia = $('#gia').offsetHeight; /* máy thấp thì chữ nhỏ lại, con cừu lùi xuống sát khăn */
    const thap = H < 760, chan = H - gia - (thap ? 100 : 118), dayChu = 40 + (W - 30) / 3 * (thap ? .72 : 1); u = nho ? kep(Math.min(W / 412, (chan - dayChu - 62) / 308), .45, .95) : kep(Math.min(W / 1440, H / 860), .72, 2.2);
    if (nho) { R = 34; B = [W * .5 + 35 * u, chan - 150 * u]; K = [44, H - gia - 74]; k = (W - 44 - 54) / DAI; } else { R = Math.round(50 * u); B = [262 * u + W * .012, H - gia - 262 * u]; K = [B[0] + 268 * u, H - gia - 118 * u]; k = (W - K[0] - 84 * u) / DAI; if (W < 1081) { B[1] -= 36 * u; K[1] -= 36 * u; } }
    tay.style.width = (nho ? 100 : 150 * u) + 'px'; tay.style.height = R * 2 + (nho ? 40 : 90 * u) + 'px'; datChu(s);
  },
  nha() { chu.width = chu.height = 0; butChu?.vut(); butChu = null; },
  buoc(s, dt) {
    const cu = cm; if (tinh) { cm = so.cm; toc = 0; } else { toc += ((so.cm - cm) * 260 - toc * 27) * dt; cm += toc * dt; if (Math.abs(so.cm - cm) < .05 && Math.abs(toc) < .5) { cm = so.cm; toc = 0; } }
    im -= dt; day += (cm - cu) * k * .8; if (im < 0 && Math.round(cu) != Math.round(cm)) s.noi(LOI.find(q => Math.round(cm) <= q[0])[1]);
    duV += ((giu ? lech : 0) - duY) * 190 * dt - duV * 13 * dt; duY = tinh ? 0 : duY + duV * dt; if (tinh) dua = 0; else { duaV += (-dua * 60 - duaV * 4 - toc * .05) * dt; dua += duaV * dt; }
    if (nhuom < 1) { nhuom = tinh ? 1 : Math.min(1, nhuom + dt * 1.5); veChu(); }
  },
  ve(s) {
    const { c, but, t, nho } = s, tru = truiCua(cm), cang = kep(Math.abs(toc) / 150), a = cuu.ve(but, { x: B[0], y: B[1], u, t, dt: s.dt || 0, tinh, tru, lanh: em((tru - .3) / .7), giat: kep(toc * .035, -9, 9), mau, mauCu, nhuom, mo: s.mo, mieng: toc > 60 ? 'o' : null }), L = cm * k;
    const [e] = but.khan({ P: f => [K[0] + L * f, K[1] + vong(f, s)], L, R, mau, soi: so.soi, u: nho ? .74 : u, t, bay: -toc * .03 });
    const b = [K[0] - 2, K[1] + R * .2], rung = cang * Math.sin(t * 60) * 3, p = new Path2D(); p.moveTo(...a); if (nho) p.bezierCurveTo(a[0] - 30, a[1] + 70 + rung, b[0] - 40, b[1] - 60, ...b); else p.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 74 * u * (1 - cang * .8) + rung, ...b); but.soiLen(p, mau, (so.soi == 'to' ? 7.5 : 5.2) * (nho ? .8 : u), day);
    const q = nho ? .7 : u, nhip = Math.abs(toc) > 8, dg = tinh ? 0 : Math.sin(t * (nhip ? 26 : 2.4)) * (nhip ? .1 : .025); but.que(K[0], K[1] + R * .72, (nho ? 50 : 122 * u) + R * 1.1, q, [-1.92 + dg, -1.2 - dg]); but.vongQue(K[0], K[1], R, mau, q);
    /* thẻ giá treo ở đầu khăn */
    const z = nho ? .78 : u; c.save(); c.translate(e[0] - (nho ? 26 : 9 * u), e[1] + (nho ? -9 : R - 8 * u)); c.rotate(kep(dua, -.9, .9)); c.scale(z, z); c.strokeStyle = '#fff3dc'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 27); c.stroke(); c.shadowColor = 'rgba(28,14,66,.45)'; c.shadowBlur = 10 * s.D; c.shadowOffsetY = 6 * s.D; c.fillStyle = '#ffc93c'; c.beginPath(); c.moveTo(-14, 22); c.lineTo(14, 22); c.lineTo(38, 40); c.lineTo(38, 86); c.lineTo(-38, 86); c.lineTo(-38, 40); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#241a4d'; c.beginPath(); c.arc(0, 32, 4.5, 0, 7); c.fill(); c.textAlign = 'center'; c.font = '900 30px Glu'; c.fillText(Math.round(cm), 0, 65); c.font = '700 14px Gra'; c.fillText('phân', 0, 80); c.restore();
    if (!daKeo && Math.abs(toc) < 3) { c.save(); c.translate(e[0] + (nho ? 34 : 58 * u) + (tinh ? 0 : Math.sin(t * 4) * 6), e[1]); c.scale(q, q); c.strokeStyle = '#ffc93c'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(48, 0); c.moveTo(29, -19); c.lineTo(48, 0); c.lineTo(29, 19); c.stroke(); c.restore(); }
    tay.style.transform = `translate(${e[0] - (nho ? 50 : 72 * u)}px,${e[1] - R - 12}px)`; s.datNoi(B[0] - 96 * u, B[1] - 158 * u);
  },
});
canh.noi(LOI[2][1]);
let g0 = [0, 0]; keo(tay, canh, { nhan(x, y) { giu = daKeo = true; g0 = [x - cm * k, y]; lech = 0; im = 0; }, di(x, y) { lech = kep(y - g0[1], -110 * u, 60 * u); doiSo({ cm: (x - g0[0]) / k }); }, tha() { giu = false; lech = 0; } });
tay.addEventListener('keydown', e => { const b = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, Home: -999, End: 999 }[e.key]; if (b) { e.preventDefault(); daKeo = true; im = 0; doiSo({ cm: so.cm + b }); } });

$('#mau').append(...Object.entries(MAU).map(([m, v]) => { const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="mau" value="${m}" aria-label="${v[0]}"><canvas width="124" height="124"></canvas>`; veCuon(l.querySelector('canvas').getContext('2d'), 62, 58, v[1]); return l; }));
$('#mau').addEventListener('change', e => doiSo({ mau: e.target.value })); $('#soi').addEventListener('change', e => doiSo({ soi: e.target.value }));
theoDoi((s, cu) => {
  $(`#mau [value=${s.mau}]`).checked = $(`#soi [value=${s.soi}]`).checked = true; $('#chi').textContent = `Dài ${s.cm} phân, ${SOI[s.soi][0]}`; $('#tong').textContent = tien(giaKhan(s)); $('#ngayDau').textContent = `đan tay, dài cỡ này ${soNgay(s.cm, s.soi).tong} ngày có`; tay.setAttribute('aria-valuenow', s.cm); tay.setAttribute('aria-valuetext', `${s.cm} phân, ${tien(giaKhan(s))}`);
  if (cu.mau && cu.mau != s.mau) { mauCu = mau; mau = s.mau; nhuom = 0; canh.noi(MAU[mau][2]); } if (cu.soi && cu.soi != s.soi) canh.noi(s.soi == 'to' ? 'Sợi to thì mau trụi hơn đó.' : 'Vậy đỡ hơn nè.'); if (tinh) canh.veLai();
});
