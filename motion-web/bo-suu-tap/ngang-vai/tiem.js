/* Mọi thứ riêng của tiệm nằm ở tệp này. Đổi cho tiệm khác thì chỉ sửa ở đây và thay ảnh trong thư mục anh/. */
export const TIEM = {
  ten: 'Ngang Vai',
  dienThoai: '0900 000 000',            // số mẫu
  diaChi: 'Số 42, đường Mẫu, phường Mẫu', // địa chỉ mẫu
  zalo: '',                             // dán đường dẫn Zalo của tiệm vào đây, để trống thì trang chỉ chép lời nhắn
  gioNgan: 'Ngày thường 8:30 tới 19:30, nghỉ thứ Ba',
  gioMo: [['Thứ Hai, thứ Tư tới thứ Sáu', '8:30 tới 19:30'], ['Thứ Bảy, Chủ nhật', '8:00 tới 20:30'], ['Thứ Ba', 'nghỉ']]
};
/* Ba độ dài. y: vị trí trên ảnh, 0 là mép trên, 1 là mép dưới. toi: đuôi tóc xuống quá chỗ này thì sang mức dài hơn. */
export const DAI = [
  { id: 'ngan', ten: 'Ngắn', cho: 'chấm vai', y: .492, toi: .56 },
  { id: 'vua', ten: 'Vừa', cho: 'qua vai', y: .645, toi: .735 },
  { id: 'dai', ten: 'Dài', cho: 'tới lưng', y: .835, toi: 1 }
];
/* Giá mẫu, nghìn đồng, chia theo cách các salon hay niêm yết: cắt một giá, còn uốn, nhuộm, phục hồi theo độ dài [ngắn, vừa, dài].
   phut là thời gian mẫu. Tiệm tính theo độ dài trước hay sau khi cắt thì sửa TINH_THEO cho đúng lời tư vấn. */
export const VIEC = [
  { id: 'cat', ten: 'Cắt', gia: [180, 180, 180], phut: [45, 45, 45] },
  { id: 'uon', ten: 'Uốn', gia: [600, 750, 900], phut: [120, 140, 160] },
  { id: 'nhuom', ten: 'Nhuộm', gia: [600, 750, 900], phut: [90, 110, 130] },
  { id: 'phuc', ten: 'Phục hồi', gia: [400, 600, 850], phut: [45, 60, 75] }
];
export const COMBO = { gom: ['cat', 'uon', 'nhuom'], gia: [1300, 1600, 1900] };   // cao hơn uốn cộng nhuộm, để thêm Cắt không thành rẻ hơn
export const CHON_SAN = ['cat', 'uon'];
export const TINH_THEO = 'Giá theo tóc sau khi cắt.';
export const KHONG_CAT = 'Giá theo độ dài tóc bạn.';   // khách không chọn Cắt
/* Ảnh sau lưng. duoi: chỗ đuôi tóc trên ảnh. cm: một chiều cao ảnh ứng với bao nhiêu cm, ước theo bề ngang vai. */
export const ANH = { goc: 'anh/lung.webp', ao: 'anh/ao.webp', gocNho: 'anh/lung-nho.webp', aoNho: 'anh/ao-nho.webp', aoO: [0.36714, 0.42207, 0.36714, 0.53883], duoi: .921, cm: 57 };
/* Ba mái tóc mẫu, xếp theo độ dài. Tiệm thay bằng ảnh tóc mình làm, chụp từ sau lưng. */
export const TOC = [
  { dai: 'ngan', anh: 'anh/dai-ngan.webp', alt: 'Tóc ngang vai gẩy sáng, đuôi cụp nhẹ', loi: 'Gẩy sáng, đuôi cụp nhẹ. Sấy nhanh, ít phải buộc.', viec: ['cat', 'nhuom'] },
  { dai: 'vua', anh: 'anh/dai-vua.webp', alt: 'Tóc nâu sẫm qua vai đang được sấy thẳng', loi: 'Nâu sẫm, sấy thẳng. Buộc lên hay để xõa đều được.', viec: ['cat', 'phuc'] },
  { dai: 'dai', anh: 'anh/dai-dai.webp', alt: 'Tóc nâu vàng dài tới lưng, nhìn từ phía sau', loi: 'Giữ dài, chỉ tỉa đuôi. Tóc dài thì phần đuôi khô trước.', viec: ['cat', 'phuc'] }
];
export const BUOC = [
  { ten: 'Chải ướt, chia lớp', loi: 'Tóc ướt chải thẳng ra mới thấy đúng độ dài. Thợ chia lớp rồi hỏi lại bạn chỗ muốn cắt.', anh: 'anh/buoc-chia.webp', alt: 'Thợ chải một lớp tóc ướt trên lòng bàn tay' },
  { ten: 'Cắt từng lớp', loi: 'Lớp dưới cắt trước, lớp trên cắt theo. Chưa chắc thì cắt dài hơn một chút, xem rồi cắt thêm.', anh: 'anh/buoc-cat.webp', alt: 'Thợ kéo một lớp tóc đen lên và đưa kéo cắt' },
  { ten: 'Tỉa mép', loi: 'Tóc khô co lên một ít, nên thợ sấy xong mới tỉa đường cuối.', anh: 'anh/buoc-tia.webp', alt: 'Tông đơ tỉa mép tóc nâu dài' }
];
export const TIEM_ANH = { anh: 'anh/tiem.webp', alt: 'Tiệm tóc cửa kính cao, ghế đen xếp trước gương lớn' };
export const NGUON = [['4682940', 'Engin_Akyurt'], ['4682949', 'Engin_Akyurt'], ['4682919', 'Engin_Akyurt'], ['4682924', 'Engin_Akyurt'], ['4769975', 'Engin_Akyurt'], ['4682912', 'Engin_Akyurt'], ['4682937', 'Engin_Akyurt'], ['5441655', 'CoiffeurTeamLaurentius']];
