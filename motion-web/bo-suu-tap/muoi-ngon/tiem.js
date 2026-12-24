/* Mọi thứ riêng của tiệm nằm ở tệp này. Đổi cho tiệm khác thì chỉ sửa ở đây và thay ảnh trong thư mục anh/. */
export const TIEM = {
  ten: 'Mười Ngón',
  nghe: 'Tiệm móng ở phố mẫu',
  dienThoai: '0900 000 000',           // số mẫu
  diaChi: 'Số 10, phố Mẫu, quận Mẫu',  // địa chỉ mẫu
  zalo: '',                            // dán đường dẫn Zalo của tiệm vào đây, để trống thì trang chỉ chép lời nhắn
  gioMo: [['Thứ Ba tới thứ Sáu', '9:00 tới 20:00'], ['Thứ Bảy, Chủ nhật', '8:30 tới 21:00'], ['Thứ Hai', 'nghỉ']]
};
/* Giá mẫu, đơn vị nghìn đồng, chia theo cách các tiệm móng hay niêm yết: nền móng + loại sơn tính theo bộ, trang trí tính theo ngón.
   phut là thời gian mẫu. */
export const NEN = [
  { id: 'that', ten: 'Móng thật', gia: 0, phut: 0 },
  { id: 'up', ten: 'Úp móng gel', gia: 120, phut: 50 },
  { id: 'dap', ten: 'Đắp gel', gia: 170, phut: 50 },
  { id: 'noi', ten: 'Nối đắp gel', gia: 240, phut: 60 }
];
export const SON = [
  { id: 'tron', ten: 'Gel trơn', gia: 90, phut: 45 },
  { id: 'thach', ten: 'Gel thạch', gia: 110, phut: 45 },
  { id: 'nhu', ten: 'Gel nhũ', gia: 120, phut: 50 },
  { id: 'meo', ten: 'Mắt mèo', gia: 150, phut: 55 }
];
export const KEM = [
  { id: 'da', ten: 'Nhặt da', gia: 30, phut: 15, san: true },
  { id: 'pha', ten: 'Phá gel cũ', gia: 30, phut: 15 }
];
export const NGON = [   // tính cho mỗi ngón
  { id: 'da', ten: 'Đính đá', gia: 10, phut: 2 },
  { id: 've', ten: 'Vẽ', gia: 20, phut: 5 }
];
export const PHOI_MAU = 20;   // từ hai màu trở lên, cộng một lần cho cả bộ
export const MAU = [
  { id: 'man', ten: 'Đỏ mận', ma: '#7d1029' },
  { id: 'co', ten: 'Đỏ cờ', ma: '#d4141f' },
  { id: 'sanho', ten: 'San hô', ma: '#ff6b4a' },
  { id: 'sua', ten: 'Hồng sữa', ma: '#f4b8c0' },
  { id: 'com', ten: 'Xanh cốm', ma: '#b3c94f' },
  { id: 'ket', ten: 'Xanh két', ma: '#0a6e62' },
  { id: 'muc', ten: 'Xanh mực', ma: '#22359c' },
  { id: 'den', ten: 'Đen', ma: '#1b181d' }
];
/* Màu lúc mở trang, từ móng ngoài cùng bên trái sang phải. */
export const LUC_DAU = ['muc', 'sanho', 'man', 'sua', 'ket', 'co', 'com', 'den', 'sua', 'sanho'];
/* Khung mười móng trên ảnh: trái, trên, rộng, cao (phần của ảnh). Thay ảnh tay thì chạy lại công cụ tách móng. */
export const ANH_TAY = { nen: 'anh/tay.webp', mong: 'anh/mong.png', mongNho: 'anh/mong-nho.png' };
/* Bộ làm sẵn. Ảnh đang là ảnh mẫu, tiệm thay bằng ảnh bộ mình làm. Giá tự tính theo bảng ở trên.
   mau: một màu cho cả mười móng, hoặc danh sách mười màu. ve, da: số thứ tự móng, đếm từ trái sang. */
export const BO = [
  { ten: 'Đỏ mận trơn', anh: 'anh/bo-man.webp', alt: 'Bàn tay sơn đỏ mận bóng đang cầm lọ sơn', nen: 'that', son: 'tron', mau: 'man' },
  { ten: 'Hoa nhí', anh: 'anh/bo-hoa.webp', alt: 'Cận cảnh móng đỏ, hai móng vẽ hoa trắng và hoa đỏ', nen: 'that', son: 'tron', mau: ['man', 'man', 'man', 'sua', 'man', 'man', 'sua', 'man', 'man', 'man'], ve: [3, 4, 7, 8] },
  { ten: 'Đen vẽ nét', anh: 'anh/bo-den.webp', alt: 'Hai bàn tay móng đen, bốn móng màu da vẽ nét đen', nen: 'up', son: 'tron', mau: ['den', 'den', 'sua', 'sua', 'den', 'den', 'sua', 'sua', 'den', 'den'], ve: [3, 4, 7, 8] },
  { ten: 'Hồng sữa nhũ', anh: 'anh/bo-nhu.webp', alt: 'Hai bàn tay ôm tách cà phê, móng hồng xen móng nhũ bạc', nen: 'dap', son: 'nhu', mau: 'sua' },
  { ten: 'San hô', anh: 'anh/bo-sanho.webp', alt: 'Bàn tay móng hồng san hô chạm vào bông loa kèn', nen: 'up', son: 'tron', mau: 'sanho' }
];
/* Các bước. viec: lấy số phút từ KEM hoặc SON ở trên, bỏ trống thì không ghi phút. */
export const BUOC = [
  { ten: 'Dọn da trước', loi: 'Thợ đẩy da, nhặt phần da thừa rồi giũa lại dáng móng. Bạn muốn tròn hay vuông thì nói lúc này.', phut: 'da', anh: 'anh/buoc-da.webp', alt: 'Bút dưỡng chấm vào da quanh móng đỏ' },
  { ten: 'Sơn từng lớp mỏng', loi: 'Một lớp nền, hai lớp màu, một lớp bóng. Thích ngón nào khác màu thì chỉ ngón đó.', phut: 'son', anh: 'anh/buoc-son.webp', alt: 'Tay cầm cọ sơn đỏ mận lên móng' },
  { ten: 'Hơ đèn', loi: 'Xong mỗi lớp thì hơ đèn cho gel khô. Khô rồi là bạn cầm điện thoại, lấy chìa khóa được ngay.', anh: 'anh/buoc-den.webp', alt: 'Hai bàn tay vừa sơn xong, cạnh máy hơ gel màu hồng' }
];
export const NGUON = [['1206308', 'joelfotos'], ['3728107', 'ivabalk'], ['3728109', 'ivabalk'], ['3728110', 'ivabalk'], ['5653459', 'Mounthive'], ['3161974', 'Alehandra13'], ['3236572', 'Alehandra13'], ['8373098', 'Long_Phung'], ['865121', 'picjumbo_com']];
