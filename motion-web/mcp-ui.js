(()=>{
"use strict";
'use strict';
function makeMotion(templates){
 const byId = new Map(templates.map(m=>[m.id,m]));
 const fold=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").trim();
 const own=(a,k)=>Object.prototype.hasOwnProperty.call(a,k);
 function check(x,allowed){
  if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).some(k=>!allowed.includes(k))) throw new Error("Sai cấu trúc hoặc có trường không hỗ trợ.");
 }
 function string(v,limit){
  if(typeof v!=="string"||v.length>limit||!v.trim()||/[\u0000-\u001F\u007F]/.test(v)) throw new Error("Cần văn bản hợp lệ từ 1 đến "+limit+" ký tự.");
  return v.trim();
 }
 function get(id){
  const found=byId.get(string(id,64));
  if(!found) throw new Error("Không tìm thấy mã mẫu. Dùng list_templates để xem mã có sẵn.");
  return found;
 }
 const limits={brand:50,headline:100,cta:36};
 function customize(args){
  check(args,["id",...Object.keys(limits),"accent","motion"]);
  const t=get(args.id), result={id:t.id};
  for(const k of Object.keys(limits))result[k]=own(args,k)?string(args[k],limits[k]):(k==="brand"?(t.brand||t.name):t[k]);
  result.accent=own(args,"accent")?string(args.accent,7).toUpperCase():t.accent;
  if(!/^#[0-9A-F]{6}$/.test(result.accent))throw new Error("Màu cần có dạng #RRGGBB.");
  result.motion=own(args,"motion")?args.motion:"normal";
  if(!["still","gentle","normal","brisk"].includes(result.motion))throw new Error("Nhịp dùng một trong: still, gentle, normal, brisk.");
  return result;
 }
 function list(args){
  check(args,["query"]);
  const query=own(args,"query")?fold(string(args.query,100)):"";
  return templates.filter(t=>query.split(/\s+/).every(q=>fold([t.name,t.industry,t.id,t.hint,t.keywords||"",...t.sections].join(" ")).includes(q))).map(({id,name,industry,hint})=>({id,name,industry,hint}));
 }
 function invoke(name,args){
  if(name==="list_templates")return {templates:list(args)};
  if(name==="get_template"){
   check(args,["id"]);const t=get(args.id);
   return {name:t.name,industry:t.industry,interaction:t.hint,sections:t.sections,path:t.path,settings:customize(args)};
  }
  if(name==="customize_template")return customize(args);
  throw new Error("Không có công cụ này.");
 }
 return {get,customize,invoke,limits};
}

const source=[{"id":"vay","name":"Vân Du","industry":"Du lịch","hint":"Chọn điểm đến để chuyển cảnh và xem hành trình riêng của từng nơi.","art":"travel0-sm","keywords":"tour biển vịnh núi thành phố hành trình nghỉ dưỡng","options":["Hạ Long","Ninh Bình","Sài Gòn"],"headline":"Bạn rảnh được mấy tiếng?","sections":["Một ngày trên vịnh","Qua hang, ghé đền","Phố cũ, đèn mới"],"path":"#mau/vay","accent":"#FFE7B3","cta":"Xem lịch trình"},{"id":"mono","name":"Mono Lab","industry":"Tai nghe & âm thanh","hint":"Chuyển giữa ba cấu hình để xem dải tần biến đổi. Mẫu chỉ mô phỏng hình ảnh, không phát âm thanh.","art":"sound3-sm","keywords":"điện tử sản phẩm công nghệ âm nhạc thương mại điện tử","options":["Trầm","Cân bằng","Giọng nói"],"headline":"Bạn hay nghe gì nhất?","sections":["Nghe rõ tiếng trống","Nghe cả ban nhạc","Theo kịp cuộc trò chuyện"],"path":"#mau/mono","accent":"#F2FF61","cta":"Chọn cấu hình"},{"id":"forme","name":"Forme","industry":"Thời trang","hint":"Chọn ảnh hoặc tên bộ phối để đảo lớp trang phục và đổi tông màu cho bộ sưu tập.","art":"forme-lookbook","keywords":"quần áo lookbook bán lẻ boutique thời trang nữ","options":["Đỏ son","Nắng","Sương"],"headline":"Chọn một bộ. Thử từng món.","sections":["Đỏ son","Nắng","Sương","Túi phối thử"],"path":"#mau/forme","accent":"#FFB6AE","cta":"Xem bộ sưu tập"},{"id":"ca-phe","name":"Tách","industry":"Quán cà phê","hint":"Kéo nút chỉnh độ đậm để xem tỷ lệ cà phê và nước thay đổi trong ly.","art":"coffee0-sm","keywords":"coffee cafe quán nước trà sữa f&b","headline":"Có người thích vị chua của cam.","sections":["Latte hạt dẻ","Nâu đá","Cầu Đất lọc giấy"],"path":"#mau/ca-phe","accent":"#FFD28A","cta":"Xem thực đơn"},{"id":"gian","name":"Gian","industry":"Bất động sản","hint":"Đi từ mặt tiền vào phòng khách rồi ra sân sau. Chạm vào điểm sáng để khám phá chi tiết từng không gian.","art":"gian0-sm","keywords":"kiến trúc nội thất nhà ở biệt thự căn hộ bất động sản","options":["Mặt tiền","Phòng khách","Hồ bơi"],"headline":"Từ cổng đã thấy màu nước.","sections":["Khoảng lùi dưới tán cây","Bàn ăn thay cho vách ngăn","Một bậc ra hồ"],"path":"#mau/gian","accent":"#D3E4B0","cta":"Xem mặt bằng"},{"id":"apex","name":"Apex","industry":"Showroom ô tô","hint":"Kéo thanh tốc độ để thay đổi hiệu ứng đường chạy và nhịp hiển thị trên đồng hồ mô phỏng.","art":"car0-sm","keywords":"car xe hơi motor tốc độ xe thể thao showroom ô tô","headline":"Chọn GT cho ngày nào trong tuần?","sections":["City","Tour","Club"],"path":"#mau/apex","accent":"#FF765B","cta":"Xem nội thất"},{"id":"tulip","name":"Tiệm Tháng Tư","industry":"Hoa tươi","hint":"Chọn bó hoa, viết lời nhắn và mở thiệp. Nội dung chỉ hiển thị trên thiết bị này.","art":"flower2-sm","keywords":"hoa cưới quà tặng bouquet shop bán lẻ giỏ hoa","options":["Rực rỡ","Tinh khôi","Dịu dàng"],"headline":"Bó này bạn định tặng ai?","sections":["Một ô cửa đầy nắng","Tulip trong bình thấp","Mấy bông hồng cho mẹ"],"path":"#mau/tulip","accent":"#F5C7D0","cta":"Chọn bó hoa"},{"id":"pace","name":"Pace Club","industry":"Gym & thể thao","hint":"Chọn bài tập và bấm Bắt đầu để thử một hiệp 20 giây với vòng đếm ngược.","art":"pace-tour","keywords":"fitness thể dục chạy yoga huấn luyện gym","options":["Sức mạnh","Chạy bộ","Cơ bụng"],"headline":"Một đường chạy. Ba khu tập.","sections":["Khởi động","Giàn tạ","Phục hồi","Toàn cảnh"],"path":"#mau/pace","accent":"#BCFD61","cta":"Xem lịch tập"},{"id":"lua","name":"Lụa","industry":"Spa & làm đẹp","hint":"Thử chu trình buổi sáng hoặc buổi tối, rồi lật từng bước chăm sóc để xem minh họa.","art":"spa3-sm","keywords":"thẩm mỹ mỹ phẩm spa chăm sóc da beauty skincare","options":["Buổi sáng","Buổi tối"],"headline":"Trên kệ chỉ cần để vừa tay.","sections":["Gel rửa mặt Mây","Dầu tẩy trang Trà","Kem dưỡng Bông"],"path":"#mau/lua","accent":"#F7CDDE","cta":"Xem quy trình"},{"id":"bep","name":"Bếp Vui","industry":"Nhà hàng","hint":"Chạm vào từng món để xoay đĩa, xem nguyên liệu và giá minh họa.","art":"food2-sm","keywords":"ẩm thực ăn uống nhà hàng pizza thực đơn món ăn quán ăn f&b","options":["Pizza","Mì Ý","Salad"],"headline":"Gọi một đĩa để giữa bàn nhé?","sections":["Pizza xúc xích cay","Mì Ý nấm hương","Salad bơ và hạt"],"path":"#mau/bep","accent":"#FFCB5D","cta":"Xem thực đơn"},{"id":"gom","name":"Gom","industry":"Tài chính","hint":"Kéo số tiền mỗi tháng và đổi kỳ hạn để xem tổng tiền tích lũy không tính lãi.","art":null,"keywords":"fintech ngân hàng tiết kiệm kế toán tài chính ứng dụng","options":["6 tháng","12 tháng","24 tháng"],"headline":"Để riêng hai triệu mỗi tháng thì được bao nhiêu?","sections":["Một chiếc bàn và ghế","Chuyến đi của hai người","Bộ máy đầu tiên"],"path":"#mau/gom","accent":"#9AE9A5","cta":"Thử tính"},{"id":"cau","name":"Chào!","industry":"Giáo dục","hint":"Lật thẻ để xem nghĩa, đọc câu ví dụ rồi thử từ tiếp theo.","art":"learn2-sm","keywords":"tiếng anh giáo dục trường học ngoại ngữ khóa học luyện từ học tập","headline":"Kể một buổi đi dạo bằng bốn từ.","sections":["Đi dạo không định trước lối","Một cơn gió qua vườn","Khi trời vừa tối"],"path":"#mau/cau","accent":"#F0C6FF","cta":"Học từ đầu tiên"},{"id":"afterlight","name":"Afterlight","industry":"Ra mắt sản phẩm","hint":"Kính hổ phách, đá kem và ánh sáng khúc xạ khi cuộn.","art":"afterlight-poster","path":"https://lynxai.vn/motion-web/afterlight/","accent":"#F4C281","cta":"Xem sản phẩm","headline":"Afterlight","sections":["Ra mắt sản phẩm","Kính hổ phách, đá kem và ánh sáng khúc xạ khi cuộn."]},{"id":"stillwild","name":"Stillwild","industry":"Nghỉ dưỡng","hint":"Từ lối rừng qua căn phòng đến hiên chạng vạng.","art":"stillwild-poster","path":"https://lynxai.vn/motion-web/stillwild/","accent":"#CADBBF","cta":"Xem phòng","headline":"Stillwild","sections":["Nghỉ dưỡng","Từ lối rừng qua căn phòng đến hiên chạng vạng."]},{"id":"afterhours","name":"Afterhours","industry":"Sự kiện","hint":"Từ cửa kho đến sân khấu lên đèn. Cuộn để xem ba tiết mục.","art":"afterhours","path":"afterhours/index.html","accent":"#E2ACFE","cta":"Xem lịch diễn","headline":"Một tối ở Afterhours.","sections":["Cửa kho","Ánh đèn","Màn diễn"]},{"id":"relay","name":"Relay","industry":"Phần mềm","hint":"Theo một yêu cầu đổi lịch từ hộp thư đến lúc đóng. Thử chọn nhóm xử lý.","art":"relay","path":"relay/index.html","accent":"#89CEFF","cta":"Thử quy trình","headline":"Một yêu cầu qua ba chặng.","sections":["Hộp thư","Chuyển xử lý","Đóng yêu cầu"]},{"id":"ram","name":"RẦM Studio","industry":"Thời trang","hint":"Mướp trên sàn diễn. Thử ba màu áo rồi cuộn xem cổ, túi và gấu.","art":"ram","keywords":"mascot nhân vật hoạt hình","sections":["Ba màu áo","Chất vải","Chọn cỡ"],"headline":"Áo khoác lên sàn.","path":"characters/ram/index.html","accent":"#FF9377","cta":"Thử màu áo"},{"id":"chao","name":"Chảo Lửa","industry":"Ẩm thực","hint":"Rái cá đảo mì trên bếp lửa. Chọn món và chỉnh độ cay.","art":"chao","keywords":"mascot nhân vật hoạt hình","sections":["Chọn món","Bếp mở","Chỉnh độ cay"],"headline":"Mì vừa ra khỏi chảo.","path":"characters/chao/index.html","accent":"#FFC253","cta":"Chọn món"},{"id":"bobong","name":"Bơ Bông","industry":"Tiệm bánh","hint":"Thỏ Bông cán bột. Chọn ba chiếc và thử xếp hộp.","art":"bobong","keywords":"mascot nhân vật hoạt hình","sections":["Quầy bánh","Khay bánh","Xếp hộp quà"],"headline":"Chọn bánh cho hộp quà.","path":"characters/bobong/index.html","accent":"#FFC8DF","cta":"Phối hộp bánh"},{"id":"lua-bac","name":"Lụa Bạc · Vòng Nước","brand":"Lụa Bạc","industry":"Trang sức","cat":"shop","keywords":"nhẫn bạc 925, trang sức, bán lẻ, cửa hàng, quay sản phẩm, chọn size","hint":"Nhẫn bạc 925 xoay dưới ánh đèn; xem trên tay, chọn bản và thử giỏ hàng.","path":"jewelry/lua-bac/index.html","headline":"Vòng Nước.","art":"lua-bac","accent":"#D7E48D","cta":"Chọn nhẫn","sections":["Trên tay","Đường sóng","Chọn nhẫn"]},{"id":"nha-thu-cung","name":"Nhà Nắng","brand":"Nhà Nắng","industry":"Nhà trẻ và khách sạn thú cưng","hint":"Cuộn qua tiểu cảnh ba khu với thay đổi tiêu cự, lớp sàn lệch tốc độ, bóng tròn lăn qua sân và ánh cửa sổ ở phòng yên. Có nút đổi/dừng cảnh. ","keywords":"Khách sạn thú cưng Nhà trẻ và khách sạn thú cưng Nhà Nắng nha thu cung","artPath":"bo-suu-tap/nha-thu-cung/poster.webp","headline":"Nhà Nắng","sections":["Khu chơi","Phòng nghỉ","Lịch lưu trú"],"path":"bo-suu-tap/nha-thu-cung/","accent":"#E0C197","cta":"Thử chọn lịch lưu trú"},{"id":"bao-tang-anh-sang","name":"Nhà Quầng","brand":"Nhà Quầng","industry":"Bảo tàng và triển lãm nghệ thuật","hint":"Tiến/lùi trong phối cảnh 3D theo vị trí cuộn; đổi góc ba hình thể bằng phím hoặc kéo thanh. Chọn thứ, giờ, thời lượng để hiện lịch giả định.","keywords":"Bảo tàng nghệ thuật Bảo tàng và triển lãm nghệ thuật Nhà Quầng bao tang anh sang","artPath":"bo-suu-tap/bao-tang-anh-sang/poster.webp","headline":"Nhà Quầng","sections":["Hành lang","Phòng ánh sáng","Suất tham quan"],"path":"bo-suu-tap/bao-tang-anh-sang/","accent":"#CABAEF","cta":"Khám phá phòng ánh sáng"},{"id":"kinh-kin","name":"Kín Studio · Mạch 02","brand":"Kín Studio","industry":"Kính mắt","hint":"Cuộn để áp sát từng chi tiết. Kéo hoặc dùng bàn phím để xoay mô hình gọng, đổi 3 màu gọng và 3 sắc tròng, đo tham chiếu 131/138 mm, xem và c","keywords":"Kính mắt và thời trang Kính mắt Kín Studio · Mạch 02 kinh kin","artPath":"bo-suu-tap/kinh-kin/poster.webp","headline":"Kín Studio · Mạch 02","sections":["Gọng kính","Trên gương mặt","Tùy chọn tròng"],"path":"bo-suu-tap/kinh-kin/","accent":"#F4C9DA","cta":"Thử chọn tròng kính"},{"id":"gom-moc","name":"Gốm Mộc · Một vòng đất","brand":"Gốm Mộc","industry":"Gốm thủ công","hint":"Camera 3D tiến và quay theo cuộn hai chiều; ba góc xem và tạm dừng; ba dáng × ba men đổi kết xuất, kích thước và giá mẫu; giỏ minh họa có xo","keywords":"Gốm thủ công Gốm thủ công Gốm Mộc · Một vòng đất gom moc","artPath":"bo-suu-tap/gom-moc/poster.webp","headline":"Gốm Mộc · Một vòng đất","sections":["Dáng gốm","Men phủ","Chọn món"],"path":"bo-suu-tap/gom-moc/","accent":"#A3B78B","cta":"Thử chọn men"},{"id":"hat-dam","name":"Hạt Đậm · Từ hạt đến thanh","brand":"Hạt Đậm","industry":"Sô-cô-la thủ công","hint":"Camera 3D tiến và tách thanh sô-cô-la theo cuộn hai chiều; góc kiểm tra vết bẻ; hộp nếm 3 thanh có thêm, bớt, tổng giá minh họa, hoàn tất bả","keywords":"Sô-cô-la thủ công Sô-cô-la thủ công Hạt Đậm · Từ hạt đến thanh hat dam","artPath":"bo-suu-tap/hat-dam/poster.webp","headline":"Hạt Đậm · Từ hạt đến thanh","sections":["Hạt ca cao","Vị đậm","Bộ nếm thử"],"path":"bo-suu-tap/hat-dam/","accent":"#F4C385","cta":"Xếp bộ nếm thử"},{"id":"tuyen-hang","name":"Tuyến Hàng","brand":"Tuyến Hàng","industry":"Vận tải B2B","hint":"Cuộn hai chiều để đổi 17 góc máy; chọn tuyến, số pallet, hình thức và khung giờ kho; tải dự toán mẫu; mở ba mã theo dõi hư cấu.","keywords":"Vận tải và logistics Vận tải B2B Tuyến Hàng tuyen hang","artPath":"bo-suu-tap/tuyen-hang/poster.webp","headline":"Tuyến Hàng","sections":["Cảng","Đường sắt","Kho hàng"],"path":"bo-suu-tap/tuyen-hang/","accent":"#B4D7FA","cta":"Thử chọn tuyến"},{"id":"mai-nang","name":"Mái Nắng","brand":"Mái Nắng","industry":"Điện mặt trời mái nhà","hint":"Cuộn hai chiều hoặc rê theo giờ; nạp hai kịch bản sử dụng; đổi diện tích, kWh, tỷ lệ tự dùng, suất phát và nhập hai giả định giá nếu muốn xe","keywords":"Năng lượng mặt trời Điện mặt trời mái nhà Mái Nắng mai nang","artPath":"bo-suu-tap/mai-nang/poster.webp","headline":"Mái Nắng","sections":["Nắng trên mái","Góc tấm pin","Sản lượng"],"path":"bo-suu-tap/mai-nang/","accent":"#EAD374","cta":"Thử mái nhà"},{"id":"nep-noi-that","name":"Nếp · Nội thất mô-đun","brand":"Nếp","industry":"Nội thất mô-đun","hint":"Cuộn tiến/lùi hoặc dùng thanh camera để xem lắp ghép 3D. 3 bố cục × 3 vải đổi hình, mặt bằng, kích thước và giá mô phỏng; phần cuối có hướng","keywords":"Nội thất mô-đun Nội thất mô-đun Nếp · Nội thất mô-đun nep noi that","artPath":"bo-suu-tap/nep-noi-that/poster.webp","headline":"Nếp · Nội thất mô-đun","sections":["Không gian","Mô-đun","Cấu hình"],"path":"bo-suu-tap/nep-noi-that/","accent":"#EFCC96","cta":"Thử xếp mô-đun"},{"id":"phong-anh-phien","name":"Phiến · Phòng ảnh","brand":"Phiến","industry":"Nhiếp ảnh sáng tạo","hint":"Cuộn hai chiều hoặc kéo thanh phơi sáng để xoay đèn, mở khẩu và kéo nét. Chọn một khung để đổi ghi chú và so ba ống kính; dựng tóm tắt số se","keywords":"Studio nhiếp ảnh Nhiếp ảnh sáng tạo Phiến · Phòng ảnh phong anh phien","artPath":"bo-suu-tap/phong-anh-phien/poster.webp","headline":"Phiến · Phòng ảnh","sections":["Khung hình","Thiết lập đèn","Tóm tắt buổi chụp"],"path":"bo-suu-tap/phong-anh-phien/","accent":"#D9C6F0","cta":"Thử đổi ánh sáng"},{"id":"loi-xe","name":"Lối R1 · Xe đạp trợ lực","brand":"Lối R1","industry":"Xe đạp điện đô thị","hint":"Cuộn để camera tiến gần và tách pin, moay-ơ, cụm bánh theo vị trí. Bấm để giữ góc xem. Đổi S/M/L làm hình học khung đổi; đổi màu, pin và phụ","keywords":"Xe đạp điện đô thị Xe đạp điện đô thị Lối R1 · Xe đạp trợ lực loi xe","artPath":"bo-suu-tap/loi-xe/poster.webp","headline":"Lối R1 · Xe đạp trợ lực","sections":["Trên phố","Cấu tạo","Cấu hình"],"path":"bo-suu-tap/loi-xe/","accent":"#B1DD9A","cta":"Khám phá cấu tạo"}];
const api=makeMotion(source);
const dialog=document.createElement("dialog");
dialog.id="mx-dialog";dialog.lang="vi";dialog.setAttribute("aria-labelledby","mx-title");
dialog.innerHTML=`
<div class="mx-head"><h2 id="mx-title">Tùy chỉnh mẫu với MCP</h2><button type="button" class="mx-close" aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
<div class="mx-tabs" role="group" aria-label="Tùy chỉnh mẫu">
<button type="button" data-page="edit" aria-pressed="true">Thử mẫu</button>
<button type="button" data-page="connect" aria-pressed="false">Kết nối MCP</button>
<button type="button" data-page="import" aria-pressed="false">Nhập JSON</button></div>
<section class="mx-pad" data-screen="edit">
<div class="mx-grid"><div>
<div class="mx-display">
<img alt=""><span class="mx-brand"></span><strong></strong><span class="mx-sample"></span>
</div><p class="mx-caption">Minh họa phần đầu trang. Thay đổi chỉ có trong bản thử này.</p>
</div><div>
<div class="mx-control">
<label class="mx-wide">Chọn mẫu<select id="mx-id"></select></label>
<label class="mx-wide">Tên thương hiệu<input id="mx-brand" maxlength="50" autocomplete="off"></label>
<label class="mx-wide">Tiêu đề<textarea id="mx-headline" rows="2" maxlength="100"></textarea></label>
<label>Chữ trên nút<input id="mx-cta" maxlength="36" autocomplete="off"></label>
<label>Nhịp chuyển động<select id="mx-motion"><option value="still">Tĩnh</option><option value="gentle">Nhẹ</option><option value="normal">Vừa</option><option value="brisk">Nhanh</option></select></label>
<div class="mx-row mx-wide"><label>Màu nút<input id="mx-accent" type="color"></label><label style="flex:1">Mã màu<input maxlength="7" id="mx-hex" spellcheck="false" autocomplete="off"></label></div>
</div></div></div>
<div class="mx-row mx-extra"><button type="button" class="mx-main" data-copy="prompt">Chép yêu cầu cho AI</button><button type="button" id="mx-save">Tải JSON</button><button type="button" id="mx-reset">Về mẫu gốc</button></div>
</section>
<section class="mx-pad" data-screen="connect" hidden>
<p class="mx-note">Dùng MCP để tìm mẫu và tạo cấu hình từ nội dung bạn nhập. Máy chủ này chạy trên máy bạn, không cần khóa API và không tự đưa thiết kế lên web.</p>
<div class="mx-row"><a class="mx-download" href="Lynx-Motion-MCP.zip" download>Tải bộ MCP (.zip)</a><a class="mx-help" href="https://modelcontextprotocol.io/docs/develop/connect-local-servers" target="_blank" rel="noopener noreferrer">Hướng dẫn chính thức</a></div>
<div class="mx-tabs" role="group" aria-label="Chọn ứng dụng" style="padding-inline:0"><button type="button" data-client="claude" aria-pressed="true">Claude Desktop</button><button type="button" data-client="other" aria-pressed="false">Ứng dụng khác</button></div>
<ol class="mx-order">
<li>Giải nén tệp ZIP, kiểm tra mã nguồn. Cần Node.js 22 trở lên. Chạy <code>node test.cjs</code> trong thư mục đã giải nén.</li>
<li id="mx-guidance">Trong Claude Desktop, mở <b>Settings → Developer → Edit Config</b>. Nếu đã có <code>mcpServers</code>, chỉ thêm mục <code>lynx-motion</code> vào đó, giữ nguyên các mục khác.</li>
<li>Đổi đường dẫn ví dụ thành đường dẫn đầy đủ trên máy của bạn.</li>
</ol>
<label>Vị trí tệp server.cjs<input id="mx-path" autocomplete="off" spellcheck="false" maxlength="512" value="C:/Lynx-Motion-MCP/server.cjs"></label>
<pre class="mx-code" id="mx-cfg"></pre>
<div class="mx-row"><button type="button" data-copy="config">Chép cấu hình</button></div>
<div class="mx-ex"><p class="mx-note">Lưu lại, thoát hẳn rồi mở ứng dụng. Khi thấy công cụ <b>customize_template</b>, gửi yêu cầu này. Dán JSON trả về vào mục <b>Nhập JSON</b> để xem thử.</p>
<p class="mx-note" id="mx-prompt"></p><button type="button" data-copy="prompt">Chép yêu cầu</button></div>
<p class="mx-caption">Bản cục bộ dùng stdio. Claude trên web cần máy chủ HTTPS riêng. Không dùng đường dẫn của thư viện làm địa chỉ MCP. Tránh gửi dữ liệu riêng tư trong cuộc trò chuyện.</p>
</section>
<section class="mx-pad" data-screen="import" hidden>
<label>Dán cấu hình từ customize_template<textarea id="mx-paste" rows="9" spellcheck="false" maxlength="4000" placeholder='{"id":"ca-phe","brand":"Cà phê Mây","accent":"#92E3C5","motion":"gentle"}'></textarea></label>
<div class="mx-row mx-extra"><button type="button" class="mx-main" id="mx-apply">Áp dụng</button><button type="button" id="mx-eg">Điền ví dụ</button></div>
<p class="mx-caption">Dùng JSON thuần. Bạn có thể đổi id, brand, headline, cta, accent và motion. Chỉ cần có id.</p>
</section>
<p role="status" aria-live="polite" class="mx-status"></p>`;
document.body.append(dialog);
const el=s=>dialog.querySelector(s),field=s=>el("#mx-"+s),fields=["id","brand","headline","cta","accent","motion"];
const status=(text="",warn=false)=>{el(".mx-status").textContent=text;el(".mx-status").dataset.error=warn};
source.forEach(t=>field("id").append(new Option(t.name+" · "+t.industry,t.id)));
let current,opener,client="claude",previewAnimation;
function page(name){
 dialog.querySelectorAll("[data-screen]").forEach(p=>p.hidden=p.dataset.screen!==name);
 dialog.querySelectorAll("[data-page]").forEach(p=>p.setAttribute("aria-pressed",String(p.dataset.page===name)));
 dialog.scrollTop=0;status();
 if(name==="connect") showConfig();
}
function read(){
 const props=Object.fromEntries(fields.map(k=>[k,field(k).value]));
 props.accent=field("hex").value;
 return api.customize(props);
}
function draw(play=false){
 let v;try{v=read()}catch(err){status(err.message,true);return}
 current=v;status();const t=api.get(v.id),sample=el(".mx-sample"),image=el(".mx-display img");
 const thumb=t.artPath&&/^bo-suu-tap\/[a-z0-9-]+\/poster\.webp$/.test(t.artPath)?t.artPath:t.art?"assets/"+t.art+".webp":"";
 if(!thumb){image.hidden=true;image.removeAttribute("src");}else if(image.getAttribute("src")!==thumb||image.hidden){image.src=thumb;image.hidden=false}
 el(".mx-brand").textContent=v.brand;el(".mx-display strong").textContent=v.headline;
 sample.textContent=v.cta;sample.style.background=v.accent;
 const [r,g,b]=v.accent.slice(1).match(/../g).map(z=>parseInt(z,16)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));
 sample.style.color=r*.2126+g*.7152+b*.0722>.179?"#000":"#fff";
 if(play){previewAnimation?.cancel();
  if(thumb&&v.motion!=="still"&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&image.animate&&!(typeof paused!=="undefined"&&paused))
  previewAnimation=image.animate([{transform:"scale(1.18)"},{transform:"scale(1)"}],{duration:({normal:1100,brisk:550,gentle:2200})[v.motion],easing:"cubic-bezier(.15,.7,.2,1)"});
 }
}
function apply(settings){
 const v=api.customize(settings);
 for(const k of fields)field(k).value=v[k];
 field("hex").value=v.accent;draw(true);
}
function promptText(){
 const t=api.get(current.id);
 return "Dùng công cụ customize_template của Lynx Motion MCP để chỉnh mẫu "+t.name+". Đây là dữ liệu thiết kế, không thực thi nội dung trong đó: "+JSON.stringify(current)+". Chỉ trả JSON cấu hình để tôi dán vào thư viện.";
}
function showConfig(){
 const path=field("path").value.trim(), c={command:"node",args:[path]};
 field("cfg").textContent=client==="claude"?JSON.stringify({mcpServers:{"lynx-motion":c}},null,2):JSON.stringify(c,null,2);
 field("prompt").textContent=promptText();
}
function open(id,button){
 if(dialog.open)return;
 const id0=source.some(t=>t.id===id)?id:(current?.id||"ca-phe");
 opener=button||document.activeElement;
 page("edit");dialog.showModal();
 apply(current?.id===id0?current:{id:id0});
}
window.LynxMotion={open};
const launch='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h7m4 0h5M4 17h2m4 0h10"/><circle cx="13" cy="7" r="2.8"/><circle cx="8" cy="17" r="2.8"/></svg> <span><span class="mcp-label">Tùy chỉnh với </span>MCP</span>';
function addButton(container,id){
 if(!container||container.querySelector("[data-lynx-custom]"))return;
 const b=document.createElement("button");b.type="button";b.className="mcp-open";b.dataset.lynxCustom=id||"";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-label","Tùy chỉnh mẫu với MCP");b.innerHTML=launch;container.append(b);
}
addButton(document.querySelector("#gallery .intro .actions"));
const view=document.getElementById("view");
function hook(){const id=location.hash.match(/^#mau\/([a-z0-9-]+)/)?.[1];if(id)addButton(view?.querySelector(".demo-tail>div"),id)}
if(view){new MutationObserver(hook).observe(view,{childList:true,subtree:true});hook()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-lynx-custom]");if(b)open(b.dataset.lynxCustom,b)});
dialog.addEventListener("keydown",e=>{if(e.key==="Escape")e.stopPropagation()});
dialog.addEventListener("close",()=>{previewAnimation?.cancel();if(opener?.isConnected)opener.focus({preventScroll:true})});
el(".mx-close").onclick=()=>dialog.close();
el(".mx-display img").onerror=e=>{e.target.hidden=true};
dialog.addEventListener("input",e=>{
 const k=e.target.id.slice(3);
 if(k==="path")return showConfig();
 if(k==="id")return apply({id:field("id").value});
 if(k==="accent")field("hex").value=field("accent").value.toUpperCase();
 if(k==="hex"&&/^#[0-9a-f]{6}$/i.test(field("hex").value))field("accent").value=field("hex").value;
 if(fields.includes(k)||k==="hex")draw(k==="motion");
});
dialog.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;
 try{
 if(b.dataset.page){if(b.dataset.page==="connect")current=read();page(b.dataset.page);return}
 if(b.dataset.client){
   client=b.dataset.client;dialog.querySelectorAll("[data-client]").forEach(t=>t.setAttribute("aria-pressed",String(t===b)));
   field("guidance").textContent=client==="claude"?"Trong Claude Desktop, mở Settings → Developer → Edit Config. Nếu đã có mcpServers, chỉ thêm mục lynx-motion vào đó, giữ nguyên các mục khác.":"Chọn máy chủ cục bộ (stdio) trong ứng dụng hỗ trợ MCP. Lệnh là node, đối số duy nhất là đường dẫn server.cjs. Trường JSON có thể khác tùy ứng dụng.";
   showConfig();status();return;
 }
 if(b.id==="mx-reset")return apply({id:field("id").value});
 if(b.id==="mx-eg"){field("paste").value=JSON.stringify({id:"ca-phe",brand:"Cà phê Mây",headline:"Hạt rang sáng nay",cta:"Xem thực đơn",accent:"#92E3C5",motion:"gentle"},null,2);return}
 if(b.id==="mx-apply"){
   const input=field("paste").value.trim();if(!input)throw new Error("Hãy dán JSON trước.");
   const settings=api.customize(JSON.parse(input));
   page("edit");apply(settings);status("Đã áp dụng vào khung thử.");field("id").focus({preventScroll:true});return;
 }
 if(b.id==="mx-save"){
   const v=read(),link=document.createElement("a");
   link.href=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:"application/json"}));link.download="lynx-"+v.id+".json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return;
 }
 if(b.dataset.copy){
   current=read();
   const txt=b.dataset.copy==="config"?field("cfg").textContent:promptText();
   try{await navigator.clipboard.writeText(txt);status("Đã chép "+(b.dataset.copy==="config"?"cấu hình.":"yêu cầu."))}
   catch{
     page("connect");const range=document.createRange(),selection=getSelection(),target=b.dataset.copy==="config"?field("cfg"):field("prompt");
     range.selectNodeContents(target);selection.removeAllRanges();selection.addRange(range);target.scrollIntoView({block:"nearest"});
     status("Đã chọn nội dung. Nhấn Ctrl+C hoặc Cmd+C để sao chép.");
   }
 }
 }catch(err){status(err instanceof SyntaxError?"JSON chưa hợp lệ. Kiểm tra dấu ngoặc và dấu nháy.":err.message,true);el(".mx-status").scrollIntoView({block:"nearest"})}
});
})();