/* MỌI THỨ CỦA TIỆM NẰM Ở ĐÂY. Đổi mẫu này thành tiệm thật thì sửa tệp này và thay ảnh trong thư mục anh/.
   Ảnh: mỗi chỗ có ba cỡ cùng tên, <tên>-nho.webp rộng 900, <tên>-vua.webp rộng 1600, <tên>-lon.webp rộng 2400. Chép ảnh của
   tiệm đè lên là trang đổi theo. Chỉ có một cỡ thì chép cùng tệp đó vào cả ba tên. Ảnh ngang 3:2 vừa nhất; riêng nen là ảnh
   đứng và chỉ có hai cỡ nho, lon.
     mo màn đầu · tra lúc ngồi chờ · co, vai, lung, tay, chan chỗ mỏi ở màn đầu · vai, lung, gay, tui, chan các gói · nen phần kết
   Chữ trong thẻ <title>, mô tả và địa chỉ canonical ở đầu index.html thì sửa tại đó, vì máy tìm kiếm đọc trước khi trang chạy. */
export const TIEM = {
  ten: 'Mỏi Đâu',
  gioiThieu: 'Tiệm xoa bóp ba giường trong hẻm. Chỉ chỗ đang mỏi, tiệm gợi ý gói, giá và giờ trống.',
  diaChi: 'Số 12, hẻm Ví Dụ, phường Ví Dụ',
  duongDi: 'Đầu hẻm có chỗ để xe máy.',
  banDo: '',                          // dán link Google Maps thì hiện nút Chỉ đường
  zalo: '',                           // điền số thì hiện nút Zalo
  dienThoai: '',                      // điền số thì hiện nút Gọi
  lamKy: 'Thợ làm kỹ chỗ {cho} hơn, giá gói vẫn vậy.',   // hiện khi khách chỉ chỗ mỏi, {cho} là tên chỗ đó
  mauVi: 'Mỏi Đâu là tiệm hư cấu trong mẫu của Lynx AI. Tên, địa chỉ, giá, lịch giường đều là ví dụ, trang không nhận khách thật. Người và phòng trong ảnh là ảnh minh họa, không liên quan tới tiệm.'
};
export const MO = 10 * 60, DONG = 22 * 60 + 30, TOI = 17 * 60 + 30;   // mở cửa, đóng cửa, bắt đầu nhận khách tối; phút tính từ 0 giờ
const DON = 10, DI = 20, BUOC = 15;   // dọn giường sau mỗi khách, thời gian khách đi tới tiệm, nhịp nhận khách

/* CÁC GÓI. Thêm gói thì chép một khối { } rồi sửa, bớt gói thì xóa khối đó, trang tự xếp lại.
   ma: tên viết liền không dấu, mỗi gói một tên · ten: tên gói khách đọc · gia: { số phút: nghìn đồng }, mấy mốc cũng được
   buoc: các bước theo đúng thứ tự làm. Bước nào chạm tới chỗ mỏi nào thì ghi mã chỗ đó phía sau, cách nhau bằng dấu cách
   hop: ai nên lấy gói này · anh: ảnh lấy từ danh sách ANH
   kin: true thì ảnh phủ kín màn, tên gói nằm trên ảnh; chỉ dùng cho ảnh có khoảng trống phía trên */
export const GOI = [
  {
    ma: 'toan-than', ten: 'Toàn thân', gia: { 60: 320, 90: 450 }, anh: 'vai',
    buoc: [['Ngâm chân'], ['Lưng', 'lung'], ['Bắp chân', 'chan'], ['Cổ vai gáy', 'co vai'], ['Bàn chân', 'chan'], ['Tay', 'tay'], ['Đầu']],
    hop: 'Lần đầu tới thì lấy 60 phút. Mỏi cả người thì 90 phút, bước nào cũng được làm lâu hơn.'
  },
  {
    ma: 'da-nong', ten: 'Toàn thân đá nóng', gia: { 60: 370, 90: 520 }, anh: 'lung',
    buoc: [['Ngâm chân'], ['Lưng', 'lung'], ['Đá nóng dọc lưng', 'lung'], ['Cổ vai gáy', 'co vai'], ['Chân', 'chan'], ['Tay', 'tay'], ['Đầu']],
    hop: 'Hợp ngày lạnh, hoặc khi bạn thích làm ấm người rồi mới bóp. Thợ thử đá trên tay mình trước.'
  },
  {
    ma: 'co-vai-gay', ten: 'Cổ vai gáy', gia: { 45: 250, 60: 320 }, anh: 'gay',
    buoc: [['Khăn nóng ủ gáy', 'co'], ['Cổ và gáy', 'co'], ['Hai bả vai', 'vai'], ['Lưng trên', 'lung'], ['Tay', 'tay'], ['Đầu']],
    hop: 'Hợp người ngồi máy cả ngày, chỉ mỏi phần trên.'
  },
  {
    ma: 'tong-hop', ten: 'Tổng hợp', gia: { 120: 620 }, anh: 'tui',
    buoc: [['Ngâm chân gừng muối', 'chan'], ['Lưng', 'lung'], ['Đá nóng dọc lưng', 'lung'], ['Cổ vai gáy', 'co vai'], ['Chân', 'chan'], ['Từng ngón tay', 'tay'], ['Chườm túi thảo dược'], ['Đầu']],
    hop: 'Có đủ hai tiếng thì lấy gói này, vừa đá nóng, vừa ngâm chân, vừa chườm túi thảo dược.'
  },
  {
    ma: 'chan', ten: 'Chân', gia: { 45: 220, 60: 280 }, anh: 'chan', kin: true,
    buoc: [['Ngâm nước gừng muối', 'chan'], ['Thoa dầu'], ['Ấn lòng bàn chân', 'chan'], ['Bắp chân', 'chan'], ['Khăn nóng']],
    hop: 'Hợp người đứng bán hàng hay đi bộ nhiều. Bạn ngồi ghế, không phải thay đồ.'
  }
];
/* CHỖ MỎI ở màn đầu. goi: các gói trang gợi ý, viết 'mã gói/số phút', gói đứng đầu được chọn sẵn. */
export const CHO = {
  co: { ten: 'Cổ', goi: ['co-vai-gay/45', 'toan-than/60'], anh: 'co' },
  vai: { ten: 'Vai', goi: ['co-vai-gay/60', 'toan-than/60'], anh: 'vai' },
  lung: { ten: 'Lưng', goi: ['da-nong/60', 'toan-than/60'], anh: 'lung' },
  tay: { ten: 'Bàn tay', goi: ['toan-than/60', 'tong-hop/120'], anh: 'tay' },
  chan: { ten: 'Bàn chân', goi: ['chan/60', 'toan-than/90'], anh: 'chan' }
};
/* ta: lời tả ảnh cho người không nhìn thấy · tam: điểm phải giữ trong khung khi ảnh bị cắt */
export const ANH = {
  co: { ta: 'Hai bàn tay day sau gáy một người nằm úp trên gối đầu màu vàng nâu', tam: '26% 40%' },
  vai: { ta: 'Hai bàn tay bóp bả vai một người nằm úp', tam: '55% 40%' },
  lung: { ta: 'Hai bàn tay lăn đá ấm trên lưng', tam: '48% 60%' },
  tay: { ta: 'Ngón cái của thợ ấn vào giữa lòng bàn tay khách, phía sau là khăn trắng', tam: '38% 55%' },
  gay: { ta: 'Hai bàn tay ấn dọc gáy và bả vai một người nằm úp', tam: '45% 45%' },
  tui: { ta: 'Hai bàn tay cầm túi vải bọc thảo dược, phía sau là lưng một người đang nằm', tam: '55% 45%' },
  chan: { ta: 'Hai bàn tay thoa dầu lên bàn chân, lọ dầu vàng đặt trên khăn', tam: '50% 50%' }
};

/* Lịch mẫu: ba giường, mỗi giường một danh sách [bắt đầu, số phút]. Cuối tuần đông hơn. Tối nào cũng chừa một giường trống đủ cho gói dài nhất. */
const THUONG = [[[1050, 60], [1170, 60]], [[1080, 45], [1290, 45]], [[1035, 90], [1215, 45]]];
const CUOI_TUAN = [[[1035, 90], [1140, 60]], [[1050, 60], [1125, 90], [1230, 60]], [[1065, 45], [1125, 60], [1200, 90]]];

/* Nguồn ảnh, phim, tiếng hiện ở chân trang. Thay ảnh của tiệm vào rồi thì xóa dòng tương ứng. */
export const NGUON = [
  ['Màn đầu', 'SocialButterflyMMG', 'https://pixabay.com/photos/stones-spa-massage-relax-salon-3184610/', 'Pixabay'],
  ['Chén trà', 'mirkostoedter', 'https://pixabay.com/photos/gr%C3%BCner-tee-tee-teekanne-japan-7807229/', 'Pixabay'],
  ['Cổ', 'massagenerds', 'https://pixabay.com/photos/massage-massage-therapist-2333200/', 'Pixabay'],
  ['Vai', 'HeikeFrohnhoff', 'https://pixabay.com/photos/massage-shoulder-relaxing-massage-389716/', 'Pixabay'],
  ['Lưng', 'HeikeFrohnhoff', 'https://pixabay.com/photos/massage-relaxing-massage-389727/', 'Pixabay'],
  ['Bàn tay', 'andreas160578', 'https://pixabay.com/photos/hands-massage-treatment-fingers-1327811/', 'Pixabay'],
  ['Bàn chân', 'Dabóczyné Gyenei Ágnes', 'https://commons.wikimedia.org/wiki/File:Reflexológia.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Gói cổ vai gáy', 'massagenerds', 'https://pixabay.com/photos/massage-massage-therapist-2333207/', 'Pixabay'],
  ['Gói tổng hợp', 'HeikeFrohnhoff', 'https://pixabay.com/photos/massage-relaxing-massage-389717/', 'Pixabay'],
  ['Phần kết', 'blueland', 'https://pixabay.com/photos/relaxation-bed-room-indoors-3065578/', 'Pixabay'],
  ['Phim hơi nước', 'Life-Of-Vids', 'https://pixabay.com/videos/id-2344/', 'Pixabay'],
  ['Tiếng nước', 'pdsounds.org', 'https://commons.wikimedia.org/wiki/File:Water_flowing_pouring_trickling.ogg', 'phạm vi công cộng']
];

/* Từ đây xuống là phép tính, không cần sửa. */
export const tien = n => (n * 1000).toLocaleString('vi-VN') + ' đ';
export const gio = p => String(Math.floor(p / 60)).padStart(2, '0') + ':' + String(p % 60).padStart(2, '0');

const lich = ngay => [0, 5, 6].includes(ngay.getDay()) ? CUOI_TUAN : THUONG;

function trong(ngay, phut, tu) {
  const ra = [];
  for (let t = Math.ceil(Math.max(TOI, tu) / BUOC) * BUOC; t + phut <= DONG; t += BUOC)
    if (lich(ngay).some(g => g.every(([a, n]) => t + phut + DON <= a || t >= a + n + DON))) ra.push(t);
  return ra;
}
/* Giờ còn trống tối nay theo đồng hồ của khách; hết thì tìm tiếp từng tối trong một tuần. cach: cách hôm nay mấy ngày. */
export function gioTrong(phut, luc) {
  for (let cach = 0; cach < 8; cach++) {
    const ngay = cach ? new Date(luc.getFullYear(), luc.getMonth(), luc.getDate() + cach) : luc;
    const gio = trong(ngay, phut, cach ? 0 : luc.getHours() * 60 + luc.getMinutes() + DI);
    if (gio.length) return { cach, ngay, gio };
  }
  return { cach: 0, ngay: luc, gio: [] };
}
