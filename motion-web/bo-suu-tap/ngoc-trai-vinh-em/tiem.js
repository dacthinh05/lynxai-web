/* Mọi thứ riêng của tiệm nằm ở tệp này. Đổi cho tiệm khác thì chỉ sửa ở đây và thay ảnh trong thư mục anh/. */
export const TIEM = {
  ten: 'Ngọc trai Vịnh Êm',
  dienThoai: '0900 000 000',            // số mẫu
  diaChi: 'Số 8, đường Mẫu, quận Mẫu',  // địa chỉ mẫu
  zalo: '',                             // dán đường dẫn Zalo của tiệm vào đây, để trống thì trang chỉ chép lời nhắn
  nghi: 2,                              // ngày nghỉ trong tuần: 0 là Chủ nhật, 1 là thứ Hai
  gio: ['9:30', '11:00', '14:30', '16:00', '18:30']
};
/* Giá mẫu, đồng một hạt. */
export const CO = [
  { ly: 6, gia: 60000, y: 'Nhỏ, nhẹ, đeo đi làm mỗi ngày.' },
  { ly: 7, gia: 90000, y: 'Cỡ nhiều người lấy nhất, đi làm hay đi tiệc đều được.' },
  { ly: 8, gia: 140000, y: 'Nhìn rõ hạt, hợp áo dài và đầm trơn.' },
  { ly: 9, gia: 220000, y: 'To, đeo một chuỗi là đủ, khỏi thêm gì.' }
];
export const DAI = [
  { phan: 40, y: 'Ôm sát cổ, hợp áo cổ thuyền.' },
  { phan: 45, y: 'Nằm ngay xương quai xanh, áo nào cũng hợp.' },
  { phan: 50, y: 'Rủ dưới xương quai xanh một chút.' },
  { phan: 60, y: 'Xuống tới ngực, đeo ngoài áo dài.' }
];
export const KHOA = 15;   // khóa vòng chiếm bao nhiêu ly
export const MAU = [{ id: 'trang', ten: 'Trắng' }, { id: 'kem', ten: 'Kem' }, { id: 'hong', ten: 'Hồng' }, { id: 'den', ten: 'Xám đen' }];
/* Năm màu da mẫu, từ sậm tới nhạt, và màu ngọc tiệm hay đưa thử trước. */
export const DA = [
  { ten: 'Nâu sậm', mau: '#5b3826', hop: ['trang', 'kem'], y: 'Ngọc trắng với ngọc kem nổi nhất trên da này.' },
  { ten: 'Ngăm', mau: '#8a5a3c', hop: ['kem', 'trang'], y: 'Thử hạt kem trước, màu ấm nên hợp da ngăm.' },
  { ten: 'Bánh mật', mau: '#b98058', hop: ['kem', 'hong'], y: 'Hạt kem hay hạt hồng đều được, đeo lên rồi chọn.' },
  { ten: 'Sáng', mau: '#dcae88', hop: ['hong', 'den'], y: 'Hạt hồng cho nhẹ, muốn nổi thì lấy hạt xám đen.' },
  { ten: 'Trắng', mau: '#f0d2b8', hop: ['den', 'hong'], y: 'Hạt trắng dễ chìm trên da này, thử hạt xám đen hoặc hồng trước.' }
];
export const NGUON = [['vietnam-cultured-pearls-jewellery-4870120', 'Tho-Ge'], ['pearls-chain-silk-velvet-jewellery-713340', 'Security']];
