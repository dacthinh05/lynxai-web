/* Màn đầu: kéo đầu khăn dài tới đâu thì con cừu trụi lông tới đó. */
import { MAU, SOI, NGAN, DAI, tien, giaKhan, soNgay, so, theoDoi, doiSo } from './tiem.js';
import { But, kep, em, PI, pha, veCuon } from './len.js';
import { Canh, $, tinh, keo } from './canh.js';
import { Cuu } from './cuu.js';
import { CuuKhoi, KHUNG, DAT, chieu, qua } from './cuu-khoi.js';
import { DangCuu } from './dang-cuu.js';
import { veGo, veRao, buiCo, khanVat, que, bongDat } from './doi-co.js';
const LOI = [[75, 'Khăn em bé hả? Lấy chút mông thôi nghen.'], [105, 'Ủa, sao mát mát.'], [135, 'Ai mở cửa sổ vậy?'], [160, 'Quần này má mua, đừng có nhìn.'], [190, 'Hình như lưng tui hở rồi.'], [220, 'Khăn ai mà dài dữ vậy?'], [239, 'Thôi, chừa cái đầu nghen.'], [999, 'Trụi lủi. Giờ ai đan cho tui?']];
const tay = $('#tay'), chu = $('#chu'), nenCo = document.createElement('canvas'); nenCo.className = 'go'; nenCo.setAttribute('aria-hidden', 'true'); $('#doi').prepend(nenCo);
/* máy không có webgl2 thì dùng con cừu vẽ phẳng của các cảnh dưới */
let cuu = null, khoi = null; const dang = new DangCuu(); try { khoi = await CuuKhoi.tao(); } catch (e) { console.info('Ấm Cổ: dùng cừu vẽ phẳng.', e.message); cuu = new Cuu(); }
let cm = tinh ? so.cm : NGAN, toc = 0, giu = false, daKeo = false, lech = 0, duY = 0, duV = 0, dua = 0, duaV = 0, day = 0, nhuom = 1, mau = so.mau, mauCu = so.mau, B, K, R, k, u, o = [], lx = 0, ly = 0, butChu = null, veChuLan = -1, im = 1.2, y0 = 0, r0 = 0, rao = null, bui = null, lat = false, moCu = [0, 0], troLuc = 9, khoiTho = [], rong = 0, rongV = 0, choTho = 0, dauSoi = null, bam = 1;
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
const nhac = f => kep(-duY, -2, 90 * u) * em((f - .35) / .65), xe = f => rong * em(f) ** 1.4 + (tinh ? 0 : Math.sin(f * 5 - canh.t * 1.7) * 2.2 * u * f + Math.sin(f * 9 - canh.t * 7) * kep(Math.abs(toc) * .03, 0, 4) * u * f);
/* chỗ trên màn hình đổi ra đơn vị của con cừu */
const veCuu = ([x, y]) => [(x - B[0]) / (100 * u) * (lat ? -1 : 1), (y - B[1]) / (100 * u)], raMan = p => { const q = chieu(p); return [B[0] + q[0] * 100 * u * (lat ? -1 : 1), B[1] + q[1] * 100 * u]; };

/* Sợi vừa tuột khỏi mình cừu còn quăn theo nếp cũ, càng gần que càng thẳng ra */
function soiQuan(a, b, vongXuong, cang, rung) {
  const p = new Path2D(), n = 90, d = Math.hypot(b[0] - a[0], b[1] - a[1]), q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + vongXuong], nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; for (let i = 0; i <= n; i++) { const f = i / n, g = 1 - f, w = Math.sin(f * d / (5.2 * u) - day * .5) * 3.4 * u * g ** 1.6 * (1 - cang * .55) * Math.min(1, f * 12) + rung * Math.sin(f * PI) * Math.sin(f * 14 + canh.t * 70); p.lineTo(g * g * a[0] + 2 * g * f * q[0] + f * f * b[0] + nx * w, g * g * a[1] + 2 * g * f * q[1] + f * f * b[1] + ny * w); } return p;
}

/* làn khói thở vẽ sẵn, mềm ở mép */
const khoiMem = Object.assign(document.createElement('canvas'), { width: 96, height: 96 }); { const g = khoiMem.getContext('2d'), h = g.createRadialGradient(48, 48, 0, 48, 48, 48); h.addColorStop(0, 'rgba(246,240,255,.6)'); h.addColorStop(.5, 'rgba(246,240,255,.26)'); h.addColorStop(1, 'rgba(246,240,255,0)'); g.fillStyle = h; g.fillRect(0, 0, 96, 96); }
/* Rút hết lông thì đầu sợi bật ra, đu xuống cỏ. Khăn ngắn lại thì nó dính về chỗ cũ. */
function roiSoi(a, v, tru, dt) {
  const roi = tru >= 1, nam = [v[0] + (lat ? 1 : -1) * 74 * u, y0 + 10 * u]; if (tinh) return roi ? nam : a; if (!roi) { bam = Math.min(1, bam + dt * 4); if (bam >= 1 || !dauSoi) { dauSoi = null; return a; } const f = em(bam); return [dauSoi.x + (a[0] - dauSoi.x) * f, dauSoi.y + (a[1] - dauSoi.y) * f]; }
  bam = 0; dauSoi ??= { x: a[0], y: a[1], vx: (v[0] - a[0]) * 1.5, vy: -90 * u }; const q = dauSoi; q.vy += 1500 * u * dt; q.vx += (nam[0] - q.x) * 22 * dt; q.vx *= Math.exp(-2.4 * dt); q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > nam[1]) { q.y = nam[1]; q.vy *= -.18; q.vx *= Math.exp(-9 * dt); } return [q.x, q.y];
}
/* chỗ sợi tách khỏi bộ lông: mấy sợi tơ chụm dần lại thành một sợi len */
function gocSoi(c, a, b) {
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]), M = MAU[mau][1]; c.save(); c.translate(...a); c.rotate(g); c.lineCap = 'round'; for (let i = 0; i < 13; i++) { const q = i / 12 * 2 - 1, x = -(7 + (i * 5 % 4) * 3) * u, y = q * 13 * u; for (const [m, z] of [[.62, 2.6], [i % 3 ? 1.02 : 1.2, 1.5]]) { c.strokeStyle = pha(M, m); c.lineWidth = z * u; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 7 * u, y + Math.sin(i * 2.3 + day * .1) * 6 * u, 6 * u, q * 6 * u, (18 + i % 3 * 5) * u, q * 1.2 * u); c.stroke(); } } c.restore();
}

const canh = new Canh('#doi', {
  dat(s) {
    const { W, H, nho } = s, gia = $('#gia').offsetHeight; /* máy thấp thì chữ nhỏ lại, con cừu lùi xuống sát rào */
    const thap = H < 760, chan = H - gia - (thap ? 100 : 112), dayChu = 40 + (W - 30) / 3 * (thap ? .72 : 1); u = nho ? kep(Math.min(W / 400, (chan - dayChu - 58) / 318), .45, .95) : kep(Math.min(W / 1440, H / 860), .72, 2.2); lat = nho && !!khoi; r0 = (nho ? 9 : 11) * u;
    if (nho) { R = 32; B = [lat ? W * .5 - 20 * u : W * .5 + 35 * u, chan - 150 * u]; K = [38, chan + 14 + r0]; k = (W - K[0] - 62) / DAI; } else { R = Math.round(48 * u); B = [252 * u + W * .012, H - gia - 246 * u]; K = [B[0] + 292 * u, H - gia - 172 * u]; k = (W - K[0] - 84 * u) / DAI; if (W < 1081) { B[1] -= 36 * u; K[1] -= 36 * u; } }
    y0 = B[1] + (khoi ? chieu([0, DAT, 0])[1] * 100 : 150) * u; const q = nho ? .8 : u, day_ = nho ? H - gia - 8 : y0 + 44 * u; veGo(nenCo, { W, H, D: s.D, y: y0, u, sang: B[0] - 60 * u }); rao = veRao({ W, D: s.D, x: K[0], y: K[1], u: q, r: r0, chan: day_ }); rao.day = day_; if (khoi && !dang.B.length) dang.buoc(.001, { toc: 0, giu: false, trui: 0, lanh: 0, tro: [1, 0], vong: [1.5, .8], moi: false, tinh }); bui = buiCo(s.D, u);
    tay.style.width = (nho ? 100 : 150 * u) + 'px'; tay.style.height = R * 2 + (nho ? 34 : 70 * u) + 'px'; datChu(s);
  },
  nha() { chu.width = chu.height = nenCo.width = nenCo.height = 0; if (rao) rao.a.width = 0; bui?.forEach(a => { a.width = 0; }); butChu?.vut(); butChu = null; khoi?.nha(); },
  buoc(s, dt) {
    const cu = cm; if (tinh) { cm = so.cm; toc = 0; } else { toc += ((so.cm - cm) * 260 - toc * 27) * dt; cm += toc * dt; if (Math.abs(so.cm - cm) < .05 && Math.abs(toc) < .5) { cm = so.cm; toc = 0; } }
    im -= dt; day += (cm - cu) * k * .8; if (im < 0 && Math.round(cu) != Math.round(cm)) s.noi(LOI.find(q => Math.round(cm) <= q[0])[1]);
    duV += ((giu ? lech : 0) - duY) * 190 * dt - duV * 13 * dt; duY = tinh ? 0 : duY + duV * dt; if (tinh) dua = 0; else { duaV += (-dua * 60 - duaV * 4 - toc * .05) * dt; dua += duaV * dt; }
    if (tinh) rong = 0; else { rongV += ((-kep(toc, -90, 90) * .30 * u - rong) * 70 - rongV * 6.5) * dt; rong += rongV * dt; }
    if (nhuom < 1) { nhuom = tinh ? 1 : Math.min(1, nhuom + dt * 1.5); veChu(); }
    if (!khoi) return; troLuc += dt; if (Math.hypot(s.mo[0] - moCu[0], s.mo[1] - moCu[1]) > 3) { if (moCu[0]) troLuc = 0; moCu = [...s.mo]; }
    const dut = truiCua(cm) >= 1; dang.buoc(dt, { toc: dut ? 0 : toc, giu: giu && !dut, trui: truiCua(cm), lanh: kep((truiCua(cm) - .3) / .7), tro: veCuu(s.mo).map(v => kep(v, -4, 6)), vong: veCuu([K[0], rao.dau]), moi: troLuc < 1.6 && !giu && !s.nho, hep: lat, tinh });
    const L = em((truiCua(cm) - .45) / .5); if (!tinh && L > .1 && dang.tho < -.2 && (choTho -= dt) < 0) { choTho = .13; khoiTho.push({ p: qua(dang.B[4], [-2.16, .5, 0]), b: 0, x: Math.random() }); } khoiTho = khoiTho.filter(q => (q.b += dt) < 1.5);
  },
  ve(s) {
    const { c, but, t, nho, D } = s, tru = truiCua(cm), cang = khoi ? kep(dang.F * 1.15) : kep(Math.abs(toc) / 150), L = cm * k, q = nho ? .8 : u, vongSat = [K[0] - (lat ? -1 : 1) * 13 * q, rao.dau + 15 * q]; let a, rut = null;
    if (khoi) {
      bongDat(c, B[0] + (lat ? 22 : 34) * u + dang.l.hx.x * 100 * u * (lat ? -1 : 1), y0 + 8 * u, 205 * u, 42 * u, .62); for (const m of dang.moc) { const p = raMan([m.x - .03, DAT, m.z]); bongDat(c, p[0] + 6 * u, p[1] + 1, 25 * u, 8 * u, .75 * (1 - kep(m.y * 5))); }
      const ty = Math.min(1, tru), S = 100 * u * D, x = B[0] + KHUNG.x * 100 * u, y = B[1] + KHUNG.y * 100 * u; rut = khoi.choRut(Math.min(.93, ty), s.dt || (tinh ? 1 : 0)); a = raMan(khoi.daRa(rut, dang.B, tru >= 1 ? .02 : .13)); a = roiSoi(a, vongSat, tru, s.dt || 0); const h = [vongSat[0] - a[0], vongSat[1] - a[1]], l = Math.hypot(...h) || 1; dang.keo = [h[0] / l * (lat ? -1 : 1), -h[1] / l, .15];
      const g = khoi.ve(S, dang, { tru, mau, mauCu, nhuom, lat }); c.save(); if (lat) { c.translate(B[0] * 2, 0); c.scale(-1, 1); } c.drawImage(g, x, y, KHUNG.w * 100 * u, KHUNG.h * 100 * u); c.restore();
      for (const m of khoiTho) { const p = raMan(m.p), f = m.b / 1.5, d = lat ? 1 : -1; const X = p[0] + d * f * (34 + m.x * 26) * u, Y = p[1] - f * (16 + m.x * 16) * u, r = (9 + f * 26) * u; c.globalAlpha = .55 * Math.sin(f * PI) ** .8; c.drawImage(khoiMem, X - r, Y - r, r * 2, r * 2); c.globalAlpha = 1; }
      dang.moc.forEach((m, i) => { const p = raMan([m.x + (i % 2 ? .07 : -.06), DAT, m.z]); coLay(c, bui[i % 3], p[0], p[1] + 9 * u, .62, t + i); });
    } else a = cuu.ve(but, { x: B[0], y: B[1], u, t, dt: s.dt || 0, tinh, tru, lanh: em((tru - .3) / .7), giat: kep(toc * .035, -9, 9), mau, mauCu, nhuom, mo: s.mo, mieng: toc > 60 ? 'o' : null });
    c.drawImage(rao.a, 0, rao.tren, s.W, rao.h);
    const e = khanVat(but, { x: K[0] + 3 * q, y: K[1], r: r0, L, R, mau, soi: so.soi, u: nho ? .74 : u, t, xe, cao: nhac }), w = (so.soi == 'to' ? 7.2 : 5) * q, mui = [K[0] + 4 * q, K[1] - r0 - 5 * q];
    /* sợi len: từ hàng lông đang rút, qua cái khoen sắt trên cọc, vô que */
    const khoen = (x0, x1) => { for (const [m, z] of [['#2a2140', 5], ['#9a93b8', 2.4]]) { c.strokeStyle = m; c.lineWidth = z * q; c.beginPath(); c.ellipse(vongSat[0], vongSat[1], 5.5 * q, 8.5 * q, 0, x0, x1); c.stroke(); } }; khoen(PI, PI * 2);
    but.soiLen(soiQuan(a, vongSat, (nho ? 26 : 64) * u * (1 - cang), cang, tinh ? 0 : kep(Math.abs(dang.nguon?.giat || 0)) * 3.2 * u), mau, w, day, 4 * u); if (khoi) gocSoi(c, a, vongSat); const p2 = new Path2D(); p2.moveTo(...vongSat); p2.quadraticCurveTo(vongSat[0] + (mui[0] - vongSat[0]) * .1 + (lat ? 16 : 5) * q * (1 - cang * .7), (vongSat[1] + mui[1]) / 2 + 10 * q, ...mui); but.soiLen(p2, mau, w, day, 2 * u); khoen(0, PI);
    /* que giữ mũi cài dọc theo cọc, que kia đan nên nhấp nhô */
    const nhip = Math.abs(toc) > 8, dg = tinh ? 0 : nhip ? Math.sin(t * 27) * .10 : 0; but.vongQue(K[0] + 4 * q, K[1] - r0 + R, R, mau, q); que(c, D, K[0] + 4 * q, K[1] - r0 + R * 2 + 6 * q, R * 2 + 104 * q, -PI / 2 + .05, q); que(c, D, K[0] + 7 * q + (nhip ? Math.cos(t * 27) * 3 * q : 0), K[1] - r0 + R * .55, R * .55 + 96 * q, -1.02 + dg, q);
    for (const y of [rao.dau + 32 * q]) { c.lineCap = 'round'; for (const [m, z] of [['#3a2350', 8], ['#8d5a3c', 5.6], ['#c08a5a', 1.4]]) { c.strokeStyle = m; c.lineWidth = z * q; c.beginPath(); c.moveTo(K[0] - 9 * q, y + 1.5 * q); c.quadraticCurveTo(K[0] + 5 * q, y - 5 * q, K[0] + 16 * q, y + 1 * q); c.stroke(); } }   // đai da giữ que vào cọc
    for (const [x, z, i] of [[K[0] - 12 * q, 1.05, 0], [K[0] + 15 * q, .85, 1], [K[0] + 430 * q, 1, 2], [K[0] + 860 * q, .95, 1]]) if (x < s.W + 30) coLay(c, bui[i], x, rao.day + 10 * q, z, t + i * 2);
    /* thẻ giá ghim ở đầu khăn */
    const z = nho ? .74 : u, tx = e[0] - (nho ? 27 : 20 * u) + xe(1) * .5, tyy = e[1] + (nho ? R * .5 : R * 1.35); c.save(); c.translate(tx, tyy); c.rotate(kep(dua, -.9, .9)); c.scale(z, z); c.strokeStyle = '#fff3dc'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 27); c.stroke(); c.shadowColor = 'rgba(28,14,66,.45)'; c.shadowBlur = 10 * D; c.shadowOffsetY = 6 * D; c.fillStyle = '#ffc93c'; c.beginPath(); c.moveTo(-14, 22); c.lineTo(14, 22); c.lineTo(38, 40); c.lineTo(38, 86); c.lineTo(-38, 86); c.lineTo(-38, 40); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#241a4d'; c.beginPath(); c.arc(0, 32, 4.5, 0, 7); c.fill(); c.textAlign = 'center'; c.font = '900 30px Glu'; c.fillText(Math.round(cm), 0, 65); c.font = '700 14px Gra'; c.fillText('phân', 0, 80); c.restore();
    const my = e[1] + R; if (!daKeo && Math.abs(toc) < 3) { const f = tinh ? 1 : em((t % 2.6) / .7) * (1 - em((t % 2.6 - 1.5) / .6)); c.save(); c.globalAlpha = tinh ? 1 : .35 + .65 * f; c.translate(e[0] + (nho ? 34 : 58 * u) + f * 12 * u, my); c.scale(q, q); c.strokeStyle = '#ffc93c'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(48, 0); c.moveTo(29, -19); c.lineTo(48, 0); c.lineTo(29, 19); c.stroke(); c.restore(); }
    tay.style.transform = `translate(${e[0] - (nho ? 50 : 72 * u)}px,${e[1] - 12}px)`; if (lat) s.datNoi(B[0] + 196 * u, B[1] - 160 * u, true); else s.datNoi(B[0] - (khoi ? 120 : 96) * u, B[1] - (khoi ? 170 : 158) * u);
  },
});
function coLay(c, a, x, y, z, t) { const w = 64 * u * z, h = 50 * u * z; c.save(); c.translate(x, y); if (!tinh) c.transform(1, 0, -(Math.sin(t * 1.3) * .5 + Math.sin(t * 2.9 + 1) * .3) * .14, 1, 0, 0); c.drawImage(a, -w / 2, -h, w, h); c.restore(); }
canh.noi(LOI[2][1]);
let g0 = [0, 0]; keo(tay, canh, { nhan(x, y) { giu = daKeo = true; g0 = [x - cm * k, y]; lech = 0; im = 0; }, di(x, y) { lech = kep(y - g0[1], -110 * u, 60 * u); doiSo({ cm: (x - g0[0]) / k }); }, tha() { giu = false; lech = 0; } });
tay.addEventListener('keydown', e => { const b = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, Home: -999, End: 999 }[e.key]; if (b) { e.preventDefault(); daKeo = true; im = 0; doiSo({ cm: so.cm + b }); } });

$('#mau').append(...Object.entries(MAU).map(([m, v]) => { const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="mau" value="${m}" aria-label="${v[0]}"><canvas width="124" height="124"></canvas>`; veCuon(l.querySelector('canvas').getContext('2d'), 62, 58, v[1]); return l; }));
$('#mau').addEventListener('change', e => doiSo({ mau: e.target.value })); $('#soi').addEventListener('change', e => doiSo({ soi: e.target.value }));
theoDoi((s, cu) => {
  $(`#mau [value=${s.mau}]`).checked = $(`#soi [value=${s.soi}]`).checked = true; $('#chi').textContent = `Dài ${s.cm} phân, ${SOI[s.soi][0]}`; $('#tong').textContent = tien(giaKhan(s)); $('#ngayDau').textContent = `đan tay, dài cỡ này ${soNgay(s.cm, s.soi).tong} ngày có`; tay.setAttribute('aria-valuenow', s.cm); tay.setAttribute('aria-valuetext', `${s.cm} phân, ${tien(giaKhan(s))}`);
  if (cu.mau && cu.mau != s.mau) { mauCu = mau; mau = s.mau; nhuom = 0; canh.noi(MAU[mau][2]); } if (cu.soi && cu.soi != s.soi) canh.noi(s.soi == 'to' ? 'Sợi to thì mau trụi hơn đó.' : 'Vậy đỡ hơn nè.'); if (tinh) canh.veLai();
});
