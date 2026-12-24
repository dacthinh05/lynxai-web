/* Một hạt ngọc trai, tính bằng dò tia rồi vẽ thành lưới chuyển màu SVG. Mặt hạt soi thấy cửa sổ, vệt đèn bên hông, căn phòng và mấy hạt nằm cạnh.
   Xà cừ là nhiều lớp mỏng chồng nhau: lớp ngoài bóng cho đốm sáng gắt, các lớp dưới tán ra quầng sáng mềm và ánh hồng ở giữa, lục ở mép. */
import { K } from './do-nghe.js';
const { kep, em } = K, cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], don = v => { const d = Math.hypot(...v); return v.map(x => x / d); };
const quat = n => { const o = [[0, 0]]; for (let k = 0; k < n; k++) { const r = Math.sqrt((k + .7) / n), g = k * 2.39996; o.push([r * Math.cos(g), r * Math.sin(g)]); } return o; };
const GON = quat(28), TOE = quat(64);
export const SAU_HAT = [0, 1, 2, 3, 4, 5].map(k => [2.03 * Math.cos(k * Math.PI / 3), 2.03 * Math.sin(k * Math.PI / 3), 0]), HAI_HAT = [[-2.02, 0, 0], [2.02, 0, 0]];
/* nen: màu thân. hong: ánh xà cừ mạnh tới đâu. bong: đốm sáng. quang: quầng mềm. den: hướng cửa sổ. ben: tâm các hạt nằm cạnh. phong: phòng sáng cỡ nào. san: màu mặt bàn hắt lên. */
export function sac({ nen, hong = .16, bong = 1, quang = 1, den = [-.50, -.58, .64], ben = SAU_HAT, phong = .05, san = [.03, .07, .06], sang = 1 }) {
  const L = don(den), U = don([L[2], 0, -L[0]]), V = [L[1] * U[2] - L[2] * U[1], L[2] * U[0] - L[0] * U[2], L[0] * U[1] - L[1] * U[0]], F2 = don([.80, .22, .50]);
  const bongDo = (p, bo) => { let s = 1; for (const c of ben) { if (c === bo) continue; const o = [c[0] - p[0], c[1] - p[1], c[2] - p[2]], t = cham(o, L); if (t > 0) s = Math.min(s, .30 + .70 * em(.70, 1.30, Math.sqrt(Math.max(0, cham(o, o) - t * t)))); } return s; };
  const than = (p, N, bo) => .78 * kep((cham(N, L) + .30) / 1.30, 0, 1) ** 2.5 * bongDo(p, bo) + .05 * Math.max(0, cham(N, F2)) + phong * (.35 + .65 * Math.max(0, N[2]));
  /* độ sáng căn phòng theo hướng R; trả về [sáng, có phải mặt bàn không] */
  const nhin = (p, R) => {
    let g = 1e9, ai = null;
    for (const c of ben) { const o = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], h = cham(o, R), q = h * h - cham(o, o) + 1; if (q > 0) { const t = -h - Math.sqrt(q); if (t > .001 && t < g) { g = t; ai = c; } } }
    if (ai) { const x = p.map((v, i) => v + R[i] * g); return [than(x, x.map((v, i) => v - ai[i]), ai) * .9, 0]; }
    const ban = em(.15, -.85, R[2]); if (ban === 1) return [0, 1];
    const h = cham(R, L), a = cham(R, U) / Math.max(.2, h), c = cham(R, V) / Math.max(.2, h);
    const o = h > 0 ? (1 - em(.20, .25, Math.abs(a))) * (1 - em(.28, .34, Math.abs(c))) * (.25 + .75 * em(.012, .03, Math.abs(a))) : 0;
    const d = em(.93, .965, cham(R, F2));
    return [(phong * (.5 + 1.6 * em(-.3, 1, h)) + o * 26 + d * .8) * (1 - ban), ban];
  };
  return (x, y) => {
    const r = Math.hypot(x, y); if (r > .998) { x *= .998 / r; y *= .998 / r; }
    const z = Math.sqrt(1 - x * x - y * y), N = [x, y, z], R = [2 * z * x, 2 * z * y, 2 * z * z - 1];
    const q0 = (x * 7919.3 + y * 5237.7) * 91.7, xc = Math.cos(q0), xs = Math.sin(q0), gom = (T, w) => { let s = 0, b = 0; for (const [u, v] of T) { const [a, m] = nhin(N, don([0, 1, 2].map(i => R[i] + (U[i] * (u * xc - v * xs) + V[i] * (u * xs + v * xc)) * w))); s += a; b += m; } return [s / T.length, b / T.length]; };
    const [net, nb] = gom(GON, .05), [nhoa, hb] = gom(TOE, .34), f = .045 * bong + .40 * (1 - z) ** 4.2, khe = em(-.12, .50, z), t = than(N, N) * (.42 + .58 * khe);
    /* Ánh xà cừ: hồng quanh giữa hạt, ngả lục rồi lam ra mép. */
    const g = 1 - z, m = [0, 1, 2].map(p => 1 + hong * (.35 + .65 * em(0, .25, g)) * Math.cos(g * 6.2 + [-.35, 2.5, 1.2][p])), tb = (m[0] + m[1] + m[2]) / 3;
    return [0, 1, 2].map(q => K.phim(sang * ((nen[q] * t + (nhoa * .15 * quang + hb * san[q] * .5) * (.35 + .65 * nen[q]) * khe) * m[q] / tb + (net + nb * san[q]) * f * khe ** .35 * (1 + (m[q] / tb - 1) * .5))));
  };
}
/* Một hạt thành chuỗi SVG, khung 280 điểm, bán kính hạt 100. bongNen: bóng hạt đổ lên nền, 0 là không vẽ. */
export function hat(o, bongNen = .75, n = 128) {
  const b = 2.07 / (n - 1), rgb = new Uint8ClampedArray(n * n * 3), s = sac(o);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -1.035 + i * b, y = -1.035 + j * b; if (Math.hypot(x, y) > 1.05) continue; const c = s(x, y); for (let q = 0; q < 3; q++) rgb[(i * n + j) * 3 + q] = c[q]; }
  const [dn, l] = K.luoi({ x0: -51.75, y0: -51.75, dx: b * 50, dy: b * 50, nx: n, ny: n, rgb, sai: 1, chong: 1.8 });
  return K.svg(`<defs>${dn}<clipPath id="tron"><circle r="49.6"/></clipPath><filter id="mem" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation=".45"/></filter><filter id="do" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="7"/></filter></defs>${bongNen ? `<ellipse cx="9" cy="11" rx="47" ry="47" fill="#000" opacity="${bongNen}" filter="url(#do)"/>` : ''}<g clip-path="url(#tron)"><g filter="url(#mem)" shape-rendering="crispEdges">${l}</g></g>`, 280, 280, '-70 -70 140 140');
}
/* Bốn màu ngọc của tiệm. */
export const MAU = {
  trang: { nen: [.94, .84, .76], hong: .11, sang: 1.42, bong: .85 },
  kem: { nen: [.95, .77, .56], hong: .10, sang: 1.36, bong: .85 },
  hong: { nen: [.95, .70, .62], hong: .13, sang: 1.36, bong: .85 },
  den: { nen: [.050, .066, .068], hong: .30, bong: 1.5, quang: 1.7 },
};
