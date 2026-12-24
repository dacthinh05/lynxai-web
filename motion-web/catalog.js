'use strict';
const categories = {all:'Tất cả',character:'Nhân vật',food:'Ẩm thực',design:'Nhà ở',life:'Phong cách',travel:'Du lịch',shop:'Bán lẻ',service:'Dịch vụ',tech:'Công nghệ',event:'Sự kiện'};
const archive = [
 ['afterlight','Afterlight','Ra mắt sản phẩm','shop','Ba ảnh chụp một lọ thủy tinh hổ phách, cuộn để lại gần từng nét cắt.'],
 ['stillwild','Stillwild','Nghỉ dưỡng','travel','Từ hiên gỗ giữa rừng thông, qua căn nhà ấm, tới mặt hồ buổi sáng.'],
 ['afterhours','Afterhours','Sự kiện','event','Cuộn để đồng hồ chạy từ lúc mở cửa tới bài cuối, sau lưng là phim quay đêm nhạc thật. Chọn giờ vào và số người.'],
 ['relay','Relay','Phần mềm','tech','Theo một yêu cầu đổi lịch từ hộp thư đến lúc đóng. Thử chọn nhóm xử lý.']
].map(([id,name,industry,cat,hint])=>({id,name,industry,cat,hint,archive:true,...(['afterhours','relay'].includes(id)?{path:id+'/index.html'}:{}),...(id==='afterhours'?{cta:'Chọn giờ vào'}:{})}));
const sequences = [
 {id:'vay',name:'Vân Du',industry:'Du lịch',cat:'travel',keywords:'tour biển vịnh núi thành phố hành trình nghỉ dưỡng',hint:'Chọn điểm đến để chuyển cảnh và xem hành trình riêng của từng nơi.',
 art:['travel0','travel1','travel3'], options:['Hạ Long','Ninh Bình','Sài Gòn'],
 notes:['Len qua những đảo đá, thả mái chèo trong làn nước lặng.','Đi thuyền trên sông, ghé ngôi đền nhỏ nép dưới vách núi.','Dạo phố từ chiều muộn đến khi những ô cửa sáng đèn.'],
 scene:`<div class="wordmark">VÂN DU.</div><div class="voyage"><small>VIỆT NAM · NHẬT KÝ ĐƯỜNG XA</small><h2 data-key="place">Hạ Long</h2><p data-key="note"></p></div><div class="ports" data-options></div>`},
 {id:'mono',name:'Mono Lab',industry:'Tai nghe & âm thanh',cat:'tech',keywords:'tai nghe điện tử sản phẩm công nghệ âm nhạc thương mại điện tử phim quay thật',hint:'Cuộn để xem lúc đeo vào và gỡ ra bên cửa sổ. Chỉnh trầm, trung, cao để tấm ảnh nhô lên theo từng dải âm.',path:'mono/index.html',cta:'Thử chỉnh âm',art:[],scene:''},
 {id:'forme',name:'Forme',industry:'Thời trang',cat:'life',keywords:'quần áo lookbook bán lẻ boutique thời trang nữ',hint:'Vuốt để đổi bộ, chạm vào từng món để xem chất liệu, chọn cỡ và tính tổng.',
 art:['outfit0','outfit1','outfit2'],options:['Đỏ son','Nắng','Sương'],
 scene:`<div class="wordmark">FORME STUDIO</div><div class="season">LOOKBOOK<br>SAIGON</div><h2>FORME</h2><div class="swatch" data-options></div><p class="edition" data-key="edition">Đỏ son</p>`},
 {id:'ca-phe',name:'Tách',industry:'Quán cà phê',cat:'food',keywords:'coffee cafe quán nước trà sữa f&b',hint:'Kéo nút chỉnh độ đậm, cà phê trong bình đổi màu theo tỷ lệ hạt và nước.',
 art:['coffee0'],scene:`<div class="wordmark">TÁCH. <span>COFFEE ROASTERY</span></div><div class="brew"><h2>Một tách <br>như ý.</h2><div class="recipe"><span class="cup"></span><div><label for="brew">Độ đậm <b data-key="brew">Vừa</b></label><input id="brew" type="range" min="1" max="5" value="3" aria-label="Độ đậm"><output data-key="recipe">18 g hạt · 270 ml nước</output></div></div></div><div class="stamp">RANG MỘC<br>• ĐÀ LẠT •</div>`},
 {id:'gian',name:'Gian',industry:'Bất động sản',cat:'design',keywords:'kiến trúc nội thất nhà ở biệt thự căn hộ bất động sản',hint:'Cuộn qua ba công trình của một văn phòng kiến trúc. Chạm vào điểm sáng để đọc ghi chú từng nơi.',
 art:['nhavuon0','nhavuon1','nhavuon2'],options:['Nhà trong cây','Phòng nhìn hồ','Hồ vườn dừa'],
 notes:['Hiên kính sáng đèn, nằm lọt dưới một thân cây lớn.','Vách gỗ mộc, sofa thấp và một bếp sưởi quay ra mặt nước.','Mặt hồ sáng đèn dưới hàng dừa lúc chạng vạng.'],
 scene:`<div class="wordmark">GIAN <span>ARCHITECTURE</span></div><div class="house-copy"><small>VĂN PHÒNG KIẾN TRÚC</small><h2>Ba công trình</h2><div data-options></div></div><button class="spot" data-act="spot" aria-label="Ghi chú công trình" aria-expanded="false"><span>+</span></button><p class="spot-note" data-key="spot" hidden></p>`},
 {id:'apex',name:'Apex',industry:'Showroom xe cổ',cat:'shop',keywords:'car xe hơi ô tô cổ coupe showroom bán xe phim quay thật',hint:'Cuộn để đèn pha tự mở, vòng quanh thân xe dưới mưa rồi vào khoang lái đỏ. Kéo thanh để bật đèn.',path:'apex/index.html',cta:'Bật đèn pha',art:[],scene:''},
 {id:'tulip',name:'Tiệm Tháng Tư',industry:'Hoa tươi',cat:'shop',keywords:'hoa cưới quà tặng bouquet shop bán lẻ giỏ hoa',hint:'Chọn bó hoa, viết lời nhắn và mở thiệp. Nội dung chỉ hiển thị trên thiết bị này.',
 art:['flower2','flower3','flower4'],options:['Rực rỡ','Tinh khôi','Dịu dàng'],
 scene:`<div class="wordmark">TIỆM THÁNG TƯ</div><div class="florist"><h2>Gửi hoa,<br>gửi thương.</h2><div data-options></div><div class="message-field"><input type="text" maxlength="75" placeholder="Một lời nhắn…" aria-label="Lời nhắn trên thiệp"><button data-act="card">Mở thiệp</button></div></div><button class="greeting" data-act="close-card" aria-label="Đóng thiệp" hidden><i>Tháng Tư</i><span data-key="greeting"></span><small>Đóng thiệp</small></button>`},
 {id:'pace',name:'Pace Club',industry:'Gym & thể thao',cat:'life',keywords:'fitness thể dục phòng tập đấm bốc tạ huấn luyện gym phim quay thật',hint:'Cuộn qua dây thừng, băng tay, bao cát và tạ tay bằng phim quay thật. Thử một hiệp 20 giây rồi chọn lớp.',path:'pace/index.html',cta:'Thử một hiệp',art:[],scene:''},
 {id:'lua',name:'Lụa',industry:'Spa & làm đẹp',cat:'life',keywords:'thẩm mỹ mỹ phẩm spa chăm sóc da beauty skincare',hint:'Thử chu trình buổi sáng hoặc buổi tối, rồi lật từng bước chăm sóc để xem minh họa.',
 art:['spa3','spa1','spa4'],options:['Buổi sáng','Buổi tối'],
 scene:`<div class="wordmark">Lụa.</div><div class="silk"><small>NGHI THỨC DƯỠNG DA</small><h2 data-key="skin">Một chút<br>ban mai.</h2><div data-options></div><button data-act="ritual" class="ritual"><span data-key="ritual">Làm sạch</span><span data-key="step">1 / 3</span><strong>Tiếp</strong></button></div><div class="silk-ring"></div>`},
 {id:'bep',name:'Bếp Vui',industry:'Nhà hàng',cat:'food',keywords:'ẩm thực ăn uống nhà hàng pizza thực đơn món ăn quán ăn f&b',hint:'Chạm vào từng món để xoay đĩa, xem nguyên liệu và giá minh họa.',
 art:['food2','food3','food4'],options:['Pizza','Mì Ý','Salad'],notes:['Sốt cà chua, ba loại phô mai, hương thảo.','Nấm hương, kem tươi, tiêu đen.','Bơ, hạt, rau xanh và củ quả.'],
 scene:`<div class="wordmark">BẾP VUI / BISTRO</div><div class="menu-copy"><small>THỰC ĐƠN HÔM NAY</small><h2 data-key="dish">Pizza</h2><p data-key="note"></p><b data-key="cost">185.000 đ</b></div><div data-options></div>`},
 {id:'gom',name:'Gom',industry:'Tài chính',cat:'service',keywords:'fintech ngân hàng tiết kiệm kế toán tài chính ứng dụng để dành tiền',hint:'Chọn mục tiêu, chỉnh số tiền mỗi tháng. Chạm vào một tháng để bỏ qua và xem ngày đủ tiền lùi lại.',path:'gom/index.html',cta:'Mở sổ góp',art:[],scene:''},
 {id:'cau',name:'Chào!',industry:'Giáo dục',cat:'service',keywords:'tiếng anh giáo dục trường học ngoại ngữ khóa học luyện từ học tập',hint:'Lật thẻ để xem nghĩa, đọc câu ví dụ rồi thử từ tiếp theo.',
 art:['learn2'],scene:`<div class="wordmark">CHÀO! / ENGLISH CLUB</div><div class="study"><h2>Mỗi ngày<br>một từ.</h2><button data-act="word">Từ tiếp theo</button></div><button class="flash" data-act="flip"><span><small data-key="index">1 / 4</small><b data-key="term">Wander</b><em data-key="sample">We wander through the city.</em><strong data-key="flip">Lật thẻ</strong></span></button>`}
];
const characters = [
 {
  "id": "ram",
  "name": "RẦM Studio",
  "industry": "Thời trang đường phố",
  "cat": "life",
  "keywords": "thời trang đường phố áo khoác dạ blazer quần giày da lookbook bán lẻ phim quay thật",
  "hint": "Cuộn để khung phim tự cắt theo từng chi tiết: ve áo, tay xắn, ống quần, đôi giày. Chọn món, chọn cỡ và xem tổng tiền.",
  "cta": "Chọn đồ",
  "character": true
 },
 {
  "id": "chao",
  "cta": "Chọn món",
  "name": "Chảo Lửa",
  "industry": "Bếp chảo",
  "cat": "food",
  "keywords": "ẩm thực nhà hàng quán ăn bếp chảo bò áp chảo món xào phim quay thật",
  "hint": "Phim quay thật trong bếp chạy theo tay cuộn. Chọn món, món ăn cùng và số phần để xem tổng tiền.",
  "character": true
 },
 {
  "id": "bobong",
  "cta": "Xếp hộp bánh",
  "name": "Bơ Bông",
  "industry": "Tiệm bánh",
  "cat": "food",
  "keywords": "tiệm bánh ngọt bánh quy cupcake hộp quà phim quay thật",
  "hint": "Cuộn để xem trộn bột, đổ hạt đường và trang trí bánh. Tự xếp một hộp ba chiếc.",
  "character": true
 }
];
const jewelry={"id": "lua-bac", "name": "Lụa Bạc", "brand": "Lụa Bạc", "cat": "shop", "industry": "Trang sức", "keywords": "nhẫn bạc trang sức tiệm nhẫn cửa hàng bán lẻ đo cỡ nhẫn phim quay thật", "hint": "Cuộn qua khay nhẫn, lúc đeo thử, bàn hàn và lúc tháo nhẫn. Chọn khay và đo cỡ tay bằng dải giấy.", "path": "jewelry/lua-bac/index.html", "cta": "Chọn khay nhẫn"};
const featured=["forme","lua-bac","bep","gian","vay"];
const allModels=[jewelry,...characters,...sequences,...archive,...newCollection];
const models=[...featured.map(id=>allModels.find(s=>s.id===id)).filter(Boolean),...allModels.filter(s=>!featured.includes(s.id))];

