/* Mọi thứ riêng của tiệm nằm ở tệp này. Đổi cho tiệm khác thì chỉ sửa ở đây và thay ảnh trong thư mục anh/. */
export const TIEM = {
  ten: 'Lụa Bến Tằm',
  dienThoai: '0900 000 000',            // số mẫu
  diaChi: 'Số 24, đường Mẫu, quận Mẫu', // địa chỉ mẫu
  zalo: '',                             // dán đường dẫn Zalo của tiệm vào đây, để trống thì trang chỉ chép lời nhắn
  nghi: 1,                              // ngày nghỉ trong tuần: 0 là Chủ nhật, 1 là thứ Hai
  gio: ['9:00', '10:30', '14:00', '15:30', '17:00']
};
/* Lụa hai màu. doc, ngang: màu sợi dọc và sợi ngang. hat: đổi số này thì nếp vải khác đi. dai: tấm treo dài bao nhiêu phần. Giá mẫu, đồng một mét. */
export const LUA = [
  { id: 'tim-dong', ten: 'Tím đồng', ta: 'Sợi dọc tím, sợi ngang đồng.', nang: 19, gia: 780000, doc: '#5a1f9c', ngang: '#d98a4a', hat: 41, dai: 1 },
  { id: 'co-vit', ten: 'Cổ vịt', ta: 'Sợi dọc xanh két, sợi ngang chàm.', nang: 16, gia: 720000, doc: '#0b8f86', ngang: '#27307f', hat: 8, dai: .86 },
  { id: 'man-chin', ten: 'Mận chín', ta: 'Sợi dọc đỏ mận, sợi ngang hồng phấn.', nang: 19, gia: 780000, doc: '#7d0f35', ngang: '#f0a3a6', hat: 67, dai: .95 },
  { id: 'rom-bac', ten: 'Rơm bạc', ta: 'Sợi dọc vàng rơm, sợi ngang xám bạc.', nang: 16, gia: 690000, doc: '#d8b45a', ngang: '#8d97ab', hat: 12, dai: .8 }
];
/* Số mét ước cho người cao chừng 1m60, vải khổ 1,15 m. Thợ đo người rồi mới chốt. */
export const MAY = [
  { id: 'ao-dai', ten: 'Áo dài', met: 3 },
  { id: 'so-mi', ten: 'Sơ mi', met: 2 },
  { id: 'vay', ten: 'Váy suông', met: 2.5 },
  { id: 'khan', ten: 'Khăn vuông', met: 1 }
];
export const GIA_SOC = 720000;
export const CHAT = [
  { ten: 'Sa tanh', nang: 19, y: 'Một mặt bóng, một mặt lì. Rủ nặng, hợp áo dài và váy.' },
  { ten: 'Crếp', nang: 16, y: 'Mặt hơi sần, ít nhăn. Hợp sơ mi và quần.' },
  { ten: 'Tơ sống', nang: 8, y: 'Mỏng, đứng phom, nhìn xuyên qua được. Hợp áo khoác ngoài và khăn.' }
];
export const NGUON = [['cocoon-silkworm-silk-cut-open-196533', 'LoggaWiggler'], ['wool-silk-carpet-weaving-center-73670', 'Hans']];
