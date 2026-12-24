/* Mặt vải có nếp, tính bằng công thức. Trang dùng để biết sọc uốn theo nếp ra sao; nguon-svg/ dùng đúng tệp này để vẽ ánh sáng, nên hai bên luôn khớp nhau. */
const bam = (i, j, s) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295 * 6.2832; };
const doc = (x, y, s, u, v) => { const t = bam(x, y, s); return Math.cos(t) * u + Math.sin(t) * v; };
/* Nhiễu gradient trơn, giá trị quanh 0. */
export function nhieu(a, b, s) {
  const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, p = f * f * f * (f * (f * 6 - 15) + 10), q = g * g * g * (g * (g * 6 - 15) + 10);
  const m = doc(i, j, s, f, g) * (1 - p) + doc(i + 1, j, s, f - 1, g) * p, n = doc(i, j + 1, s, f, g - 1) * (1 - p) + doc(i + 1, j + 1, s, f - 1, g - 1) * p;
  return m * (1 - q) + n * q;
}
const song = (n, e) => 1 - Math.sqrt(4 * n * n + e);

/* Dựng nếp cho khung W x H. huong: hướng nếp (radian). day: nếp dày hay thưa. S: bao nhiêu điểm ảnh là một đơn vị vải.
   bien: độ cao của nếp lớn, nếp vừa, nếp nhỏ và độ võng chung. Trả về lưới độ cao h theo trục dọc nếp a, ngang nếp b, và hàm tai(x, y) đọc độ cao. */
export function nep({ W, H, S = 900, huong = -.8, hat = 41, day = 2.5, bien = [.22, .085, .022, .09], da = 8, db = 4 }) {
  const C = Math.cos(huong), N = Math.sin(huong), goc = [[0, 0], [W, 0], [0, H], [W, H]], A = goc.map(([x, y]) => x * C + y * N), B = goc.map(([x, y]) => -x * N + y * C);
  const a0 = Math.min(...A) - 3 * da, b0 = Math.min(...B) - 6 * db, na = Math.ceil((Math.max(...A) + 3 * da - a0) / da), nb = Math.ceil((Math.max(...B) + 6 * db - b0) / db), h = new Float32Array(na * nb);
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
    const a = (a0 + i * da) / S, b = (b0 + j * db) / S, q = b + .36 * nhieu(a + 5, b + 2, hat) + .13 * nhieu(a * 1.9 + 1, b * 1.9 + 9, hat + 1) + .03 * nhieu(a * 4, b * 4, hat + 6);
    const g1 = song(nhieu(a * .6 + 3, q * day + 1, hat + 2), .008), g2 = song(nhieu(a * .9 + 8, q * day * 2.1 + 4, hat + 3), .012), g3 = song(nhieu(a * 1.5 + 2, q * day * 4.3 + 7, hat + 4), .03);
    h[i * nb + j] = bien[0] * g1 + bien[1] * g2 * (.35 + .9 * g1) + bien[2] * g3 * (.2 + g1) + bien[3] * nhieu(a * .7, b * .9, hat + 9);
  }
  const lay = (i, j) => {
    i = i < 0 ? 0 : i > na - 1.001 ? na - 1.001 : i; j = j < 0 ? 0 : j > nb - 1.001 ? nb - 1.001 : j;
    const x = i | 0, y = j | 0, f = i - x, g = j - y, k = x * nb + y; return (h[k] * (1 - g) + h[k + 1] * g) * (1 - f) + (h[k + nb] * (1 - g) + h[k + nb + 1] * g) * f;
  };
  return { h, na, nb, a0, b0, da, db, C, N, S, lay, tai: (x, y) => lay((x * C + y * N - a0) / da, (-x * N + y * C - b0) / db) };
}
/* Hai tấm vải của trang. xuat.py và app.js cùng đọc ở đây. */
export const DAU = { W: 1440, H: 900, S: 900, huong: -.8, hat: 41, day: 2.5 };
export const TREO = { W: 720, H: 720, S: 720, huong: -1.63, hat: 23, day: 2.7, bien: [.085, .05, .014, .05] };

/* Bản đồ sọc: mỗi điểm trên vải ghi cos và sin của pha sọc, đổi về 0 tới 255. Sọc trôi hay đổi hướng chỉ là trộn lại hai kênh này,
   một phép nhân màu cho cả tấm, không phải tính lại ánh sáng. pha(x, y, cao) trả về [kênh đỏ, kênh lục] từ -1 tới 1. */
const TAU = Math.PI * 2;
export const GAT = 9;   // mép sọc gắt tới đâu
export const phaDau = (x, y, c) => { const q = (y / 900 + .30 * c + .10 * x / 900 + .03 * nhieu(x / 900 * 1.3, y / 900 * 1.3, 8)) * 21 * TAU; return [Math.cos(q), Math.sin(q)]; };
export const phaTreo = (x, y, c) => [Math.cos((y / 720 + .22 * c) * 13 * TAU), Math.cos((x / 720 + .16 * c) * 13 * TAU)];
export function banDo(khung, w, h, pha) {
  const n = nep({ ...khung, da: 12, db: 6 }), d = new ImageData(w, h), kx = khung.W / w, ky = khung.H / h;
  for (let y = 0, t = 0; y < h; y++) for (let x = 0; x < w; x++, t += 4) {
    const [a, b] = pha(x * kx, y * ky, n.tai(x * kx, y * ky)); d.data[t] = 127.5 + 127 * a; d.data[t + 1] = 127.5 + 127 * b; d.data[t + 3] = 255;
  }
  return d;
}
