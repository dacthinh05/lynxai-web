/* Đống ngọc đầu trang. Trang vẽ từng khung hình bằng tệp này; nguon-svg/xuat.py cũng dùng nó để vẽ ảnh chờ, nên ảnh chờ khớp khung đầu tiên. */
const TAU = Math.PI * 2;
/* W, H: khung vẽ. P: khoảng cách hai hạt. co(x, y, j): chỗ nào có hạt. tam, bien: chỗ phồng ở giữa khoảng nào, đi xa bao nhiêu. R: chỗ phồng rộng chừng nào. */
export const DAU = { W: 1440, H: 900, P: 62, R: 235, tam: [980, 450], bien: [210, 130], co: (x, y, j) => x > 610 + 46 * Math.sin(j * .9) + 34 * Math.sin(j * 2.3 + 1) };
export const NHO = { W: 780, H: 1400, P: 86, R: 240, tam: [400, 270], bien: [130, 80], co: (x, y) => y < 560 + 34 * Math.sin(x * .012 + 1) + 26 * Math.sin(x * .031) };
/* Bảng hạt đã nướng: mỗi cột một màu, mỗi hàng một độ nhòe, hàng cuối nét nhất. */
export const O = 256, COT = 6, HANG = 4, NHOE = [3.2, 1.9, .8, 0];
export function xep(k) {
  let a = 77; const nn = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ds = [], P = k.P;
  for (let j = -2; j * P * .866 < k.H + 2 * P; j++) for (let i = -2; i * P < k.W + 2 * P; i++) {
    const x = (i + (j & 1) / 2) * P + 20, y = j * P * .866 + 12; if (!k.co(x, y, j)) continue;
    const den = ((i - (j >> 1)) - j + 90) % 3 === 0; ds.push({ x: x + (nn() - .5) * P * .05, y: y + (nn() - .5) * P * .05, k: P / 100 * (.965 + nn() * .045), c: den ? 4 + (nn() * 2 | 0) : nn() * 4 | 0, m: 1 });
  }
  return ds;
}
export const noiPhong = (k, t) => [k.tam[0] + k.bien[0] * Math.sin(t * .34), k.tam[1] + k.bien[1] * Math.sin(t * .47)];
const quang = (g, x, y, r, mau) => { const d = g.createRadialGradient(x, y, 0, x, y, r); mau.forEach(([a, c]) => d.addColorStop(a, c)); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
/* Lớp tối dần ra góc: tâm, bán kính, các điểm màu. Trang dùng nó làm lớp CSS đứng yên. */
export const goc = k => [k.W * .45, k.H * .2, Math.max(k.W, k.H) * .85, [[.3, 'rgba(1,10,8,0)'], [.75, 'rgba(1,10,8,.30)'], [1, 'rgba(1,10,8,.70)']]];
/* t: giây. bx, by: tâm chỗ phồng. Vẽ trong hệ tọa độ W x H, người gọi lo phóng to thu nhỏ. Không đưa nhung thì chỉ vẽ hạt trên nền trong suốt. */
export function ve(g, k, ds, bang, nhung, t, bx, by) {
  const M = .78 + .16 * Math.sin(t * 1.25), R2 = k.R * k.R, tang = [[], [], [], [], [], [], [], []];
  const o = bang.o || O; if (nhung) g.drawImage(nhung, 0, 0, k.W, k.H); else g.clearRect(-k.W, -k.H, 3 * k.W, 3 * k.H);
  for (const d of ds) { const x = d.x - bx, y = d.y - by; d.m = 1 + M * Math.exp(-(x * x + y * y) / R2); tang[Math.min(7, (d.m - 1) * 8.6 | 0)].push(d); }
  tang.forEach((hs, n) => {
    /* chỗ phồng đổ bóng xuống mấy hạt nằm thấp, về phía xa cửa sổ */
    if (n === 1) quang(g, bx + k.R * .30, by + k.R * .34, k.R * 2.1, [[0, 'rgba(0,10,8,0)'], [.42, `rgba(0,10,8,${(.62 * M).toFixed(3)})`], [1, 'rgba(0,10,8,0)']]);
    for (const d of hs) {
      const s = 140 * d.k * d.m, x = bx + (d.x - bx) * d.m, y = by + (d.y - by) * d.m; if (x < -99 || y < -99 || x > k.W + 99 || y > k.H + 99) continue;
      g.drawImage(bang, d.c * o, Math.min(HANG - 1, n) * o, o, o, x - s / 2, y - s / 2, s, s);
    }
  });
  if (nhung) { const [x, y, r, mau] = goc(k); quang(g, x, y, Math.max(r, 2 * k.H), mau.map(([a, c]) => [a * r / Math.max(r, 2 * k.H), c]).concat([[1, 'rgba(1,10,8,.70)']])); }
}
/* Bảng hạt cho vòng cổ: mỗi hàng một màu, mỗi cột một hướng đèn từ trái qua phải. */
export const VONG = { o: 128, cot: 15, mau: ['trang', 'kem', 'hong', 'den'], den: i => [Math.sin((i / 14 - .5) * 2.1), -.55, .8] };
