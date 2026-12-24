/* Sổ của tiệm: tám màu, bảng giá, cách tính lon. Cả trang dùng chung một bức tường đang tính. */
export const MAU = [
  ['DY 12', 'Vàng phố cổ', '#e3a82b', 'Vàng này tôi hợp.'],
  ['DY 27', 'Xanh cửa sổ', '#1f7f78', 'Xanh thì dễ. Nghề của tôi.'],
  ['DY 33', 'Hồng gạch bông', '#dc8a84', 'Hồng hả? Đừng chụp hình nha.'],
  ['DY 41', 'Đỏ ngói', '#b23c28', 'Đỏ vầy muỗi thấy tôi hết.'],
  ['DY 02', 'Trắng vôi', '#efe9db', 'Trắng thì tôi trốn vô đâu?'],
  ['DY 58', 'Xanh mạ', '#9dbf47', 'Màu này tôi mặc ở nhà hoài.'],
  ['DY 64', 'Tím sim', '#6d4c90', 'Tím thì chờ tôi ráng chút.'],
  ['DY 90', 'Than bếp', '#373b40', 'Tối vầy vấp ghế đó.'],
].map(([ma, ten, hex, cau]) => ({ ma, ten, hex, cau, rgb: [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) }));

/* Giá mẫu, đồng. Thứ tự lon: 15 lít, 5 lít, 1 lít. */
export const LIT = [15, 5, 1];
export const LOAI = { trong: ['Sơn trong nhà', [990000, 390000, 98000]], ngoai: ['Sơn ngoài trời', [1650000, 620000, 145000]], lot: ['Sơn lót', [850000, 330000, 80000]] };
export const tien = n => n.toLocaleString('vi-VN') + '\u00a0đ';
export const met = n => n.toLocaleString('vi-VN') + ' mét';

/* Chọn cách mua rẻ nhất mà đủ số lít. */
export function tinhLon(lit, gia) {
  let tot = null;
  for (let a = 0; a <= Math.ceil(lit / 15); a++) for (let b = 0; b <= 3; b++) {
    const c = Math.max(0, Math.ceil(lit - a * 15 - b * 5 - 1e-6)), g = a * gia[0] + b * gia[1] + c * gia[2];
    if (!tot || g < tot.g) tot = { g, n: [a, b, c] };
  }
  return tot;
}
export const keLon = n => n.map((x, i) => x && `${x} lon ${LIT[i]} lít`).filter(Boolean).join(', ');

/* Tường cao 3 mét, một lít phủ chừng 11 mét vuông một lớp, sơn màu hai lớp, lót một lớp. */
export const so = { mau: 0, dai: 6, loai: 'trong', lot: false };
const nghe = new Set();
export const theoDoi = f => { nghe.add(f); f(so); };
export const doiSo = moi => { Object.assign(so, moi); for (const f of nghe) f(so); };
export function tinh() {
  const m2 = so.dai * 3, son = tinhLon(m2 * 2 / 11, LOAI[so.loai][1]), lot = so.lot ? tinhLon(m2 / 11, LOAI.lot[1]) : null;
  return { m2, son, lot, tong: son.g + (lot?.g || 0) };
}
