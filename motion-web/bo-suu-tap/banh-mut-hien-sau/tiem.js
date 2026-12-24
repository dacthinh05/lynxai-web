/* Mọi thứ riêng của tiệm nằm ở tệp này. Đổi cho tiệm khác thì chỉ sửa ở đây và thay ảnh trong thư mục anh/. */
export const TIEM = {
  ten: 'Bánh mứt Hiên Sau',
  dienThoai: '0900 000 000',            // số mẫu
  diaChi: 'Số 16, đường Mẫu, quận Mẫu', // địa chỉ mẫu
  zalo: '',                             // dán đường dẫn Zalo của tiệm vào đây, để trống thì nút chỉ báo đây là tiệm ví dụ
  khoaSo: { chap: 18, gio: 21 },        // khóa sổ lúc 21 giờ ngày 18 tháng Chạp giờ Việt Nam, máy khách ở múi giờ nào cũng vậy
  luonMo: true,                         // trang mẫu: qua giờ khóa sổ thì tự chuyển sang Tết năm sau để ai vào cũng thử được. Tiệm thật thì đổi thành false
  coc: 30                               // cọc bao nhiêu phần trăm tiền món
};
/* Giá mẫu. Chia túi nhỏ để khách lấy mỗi thứ một ít: năm túi 100 g là đầy khay. con: false thì món hiện "Hết rồi" trong danh sách và tự rút khỏi khay.
   cho: 'khay' là nằm trong một ngăn, 'ben' là để trên đĩa cạnh khay (tối đa hai món), rong là bề ngang tấm ảnh so với đĩa, tính theo phần trăm. Khay tự chia từ 4 tới 8 ngăn theo số món còn bán.
   Có hơn 8 loại thì món thứ 9 trở đi chỉ nằm trong danh sách. Ảnh món dựng bằng nguon-anh/khay-mut.py, tên ảnh theo id. */
export const MON = [
  { id: 'chung', cho: 'ben', ten: 'Bánh chưng', goi: 'cái 600 g', gia: 60000, rong: 64, con: true, ta: 'Nếp, đậu xanh, thịt ba chỉ, gói lá dong.' },
  { id: 'tet', cho: 'ben', ten: 'Bánh tét', goi: 'đòn 700 g', gia: 70000, rong: 94, con: true, ta: 'Nhân đậu mỡ, quanh nhân có viền nếp tím. Cắt được chừng 6 khoanh.' },
  { id: 'dua', cho: 'khay', ten: 'Mứt dừa', goi: 'túi 100 g', gia: 20000, con: true, ta: 'Sợi to, dẻo, không phẩm màu.' },
  { id: 'gung', cho: 'khay', ten: 'Mứt gừng', goi: 'túi 100 g', gia: 18000, con: true, ta: 'Gừng cắt lát, còn cay. Hợp uống trà.' },
  { id: 'tac', cho: 'khay', ten: 'Mứt tắc', goi: 'túi 100 g', gia: 22000, con: true, ta: 'Để nguyên trái, chua ngọt, áo đường mỏng.' },
  { id: 'cam', cho: 'khay', ten: 'Mứt vỏ cam', goi: 'túi 100 g', gia: 25000, con: true, ta: 'Hơi the, hơi đắng ở cuối. Món này người lớn hay thích.' },
  { id: 'lac', cho: 'khay', ten: 'Kẹo đậu phộng', goi: 'gói 100 g', gia: 15000, con: true, ta: 'Đậu rang, đường thắng tới, cắn giòn.' },
  { id: 'dieu', cho: 'khay', ten: 'Hạt điều rang muối', goi: 'túi 100 g', gia: 38000, con: false, ta: 'Rang muối, còn nguyên hạt.' }
];
/* Những ngày tháng Chạp tiệm giao hàng. Ngày dương tự tính theo bảng Tết bên dưới. */
export const NGAY_CHAP = [23, 24, 25, 26, 27, 28];
/* Mùng 1 Tết theo giờ Việt Nam và số ngày của tháng Chạp trước đó. */
export const TET = [['2027-02-06', 29], ['2028-01-26', 29], ['2029-02-13', 29], ['2030-02-02', 29], ['2031-01-23', 29], ['2032-02-11', 29], ['2033-01-31', 30], ['2034-02-19', 30], ['2035-02-08', 30]];
/* tanNha: false thì tin đặt hàng không hỏi địa chỉ. */
export const GIAO = [
  { id: 'ghe', ten: 'Ghé tiệm lấy', phi: 0, tanNha: false },
  { id: 'gan', ten: 'Giao trong 5 km', phi: 25000, tanNha: true },
  { id: 'xa', ten: 'Giao từ 5 tới 12 km', phi: 45000, tanNha: true }
];
const PX = 'https://pixabay.com/photos/', FL = 'https://www.flickr.com/photos/';
export const NGUON = [
  ['Bánh chưng', 'Quách Triều', FL + '143279016@N06/31731277312', 'phạm vi công cộng'],
  ['Bánh tét', 'Quách Triều', FL + '143279016@N06/31731273152', 'phạm vi công cộng'],
  ['Mứt dừa', 'Phương Huy', 'https://commons.wikimedia.org/wiki/File:B%C3%A1nh_x%E1%BB%91p_m%E1%BB%A9t_d%E1%BB%ABa_T%E1%BA%BFt_2018_nh%C3%A0_c%E1%BA%ADu_C%E1%BA%A3m_(1).jpg', 'phạm vi công cộng'],
  ['Mứt gừng', 'François Nguyen', FL + '198613871@N06/53467556173', 'CC BY 2.0'],
  ['Mứt tắc', 'Hans', PX + 'kumquat-dried-fruits-dried-candied-357877/', 'Pixabay'],
  ['Mứt vỏ cam', 'Rebecca Siegel', FL + '70757891@N00/11595271984', 'CC BY 2.0'],
  ['Kẹo đậu phộng', 'WikimediaImages', PX + 'candy-sugar-sweet-unhealthy-food-2201931/', 'Pixabay'],
  ['Hạt điều', 'Michael_Luenen', PX + 'cashew-nuts-nuts-snack-salty-1549580/', 'Pixabay']
];
