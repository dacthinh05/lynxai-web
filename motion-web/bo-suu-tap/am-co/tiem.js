/* Sổ của tiệm: màu len, cỡ sợi, giá, số vòng, số ngày. Cả trang cùng đọc và cùng sửa một cái khăn trong "so". */
export const NGAN = 60, DAI = 240, VONG = 50, THA = 25, BOT = 20000, GUI = 30000;
export const MAU = {
  kem: ['Kem', [246, 232, 204], 'Màu này là màu tui.'],
  do: ['Đỏ gạch', [222, 68, 48], 'Đỏ vầy đi Tết luôn.'],
  nghe: ['Vàng nghệ', [246, 176, 34], 'Ai cũng tưởng tui là củ nghệ.'],
  reu: ['Xanh rêu', [120, 150, 72], 'Đứng ngoài đồi khỏi ai kiếm ra.'],
  hong: ['Hồng phấn', [244, 142, 164], 'Hồng hả? Đẹp trai mà.'],
};
/* tên, giá một phân, độ to của mũi, một giờ đan được mấy phân */
export const SOI = { vua: ['sợi vừa', 1500, 1, 10], to: ['sợi to', 2200, 1.65, 16] };

export const tien = n => n.toLocaleString('vi-VN') + '\u00a0đ';
/* Quàng được mấy vòng: mỗi vòng ăn 50 phân, hai đầu phải còn ít nhất 25 phân để thả. */
export const soVong = cm => Math.max(0, Math.floor((cm - THA * 2) / VONG));
/* Mỗi ngày đan năm tiếng, xong thì thêm một ngày giặt với phơi. */
export const soNgay = (cm, soi) => { const dan = Math.ceil(cm / SOI[soi][3] / 5); return { dan, tong: dan + 1 }; };
export const giaKhan = s => s.cm * SOI[s.soi][1];
export const tinh = s => { const khan = giaKhan(s), bot = s.cu ? BOT : 0, gui = s.nhan == 'gui' ? GUI : 0; return { khan, bot, gui, tong: khan - bot + gui }; };
const THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
export const ngayXong = (s, nay = new Date()) => { const d = new Date(nay.getFullYear(), nay.getMonth(), nay.getDate() + soNgay(s.cm, s.soi).tong); return `${THU[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`; };

export function donHang(s, nay) {
  const k = tinh(s), n = soNgay(s.cm, s.soi), v = soVong(s.cm);
  return ['Ấm Cổ, đơn khăn len (đơn mẫu)', `Màu: ${MAU[s.mau][0]}`, `Cỡ sợi: ${SOI[s.soi][0]}, ${tien(SOI[s.soi][1])} một phân`, `Dài: ${s.cm} phân, ${v ? `quàng được ${v} vòng` : 'vắt hờ, chưa đủ một vòng'}`,
    `Khăn: ${tien(k.khan)}`, k.bot && `Có đem khăn cũ: bớt ${tien(k.bot)}`, k.gui ? `Gửi tận nhà: ${tien(k.gui)}` : 'Ghé tiệm lấy', `Tổng: ${tien(k.tong)}`,
    `Đan ${n.dan} ngày, giặt phơi 1 ngày, xong ${ngayXong(s, nay)}`].filter(Boolean).join('\n');
}

export const so = { cm: 120, mau: 'kem', soi: 'vua', cu: false, nhan: 'ghe' };
const nghe = new Set();
export const theoDoi = f => { nghe.add(f); f(so, {}); };
export const doiSo = moi => { if (moi.cm != null) moi.cm = Math.min(DAI, Math.max(NGAN, Math.round(moi.cm))); const cu = { ...so }; if (Object.keys(moi).every(k => so[k] === moi[k])) return; Object.assign(so, moi); for (const f of nghe) f(so, cu); };
