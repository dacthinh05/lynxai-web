'use strict';
const categories = {all:'Tất cả',character:'Nhân vật',food:'Ẩm thực',design:'Nhà ở',life:'Phong cách',travel:'Du lịch',shop:'Bán lẻ',service:'Dịch vụ',tech:'Công nghệ',event:'Sự kiện'};
const archive = [
 ['afterlight','Afterlight','Ra mắt sản phẩm','shop','Kính hổ phách, đá kem và ánh sáng khúc xạ khi cuộn.'],
 ['stillwild','Stillwild','Nghỉ dưỡng','travel','Từ lối rừng qua căn phòng đến hiên chạng vạng.'],
 ['afterhours','Afterhours','Sự kiện','event','Từ cửa kho đến sân khấu lên đèn. Cuộn để xem ba tiết mục.'],
 ['relay','Relay','Phần mềm','tech','Theo một yêu cầu đổi lịch từ hộp thư đến lúc đóng. Thử chọn nhóm xử lý.']
].map(([id,name,industry,cat,hint])=>({id,name,industry,cat,hint,archive:true,...(['afterhours','relay'].includes(id)?{path:id+'/index.html'}:{})}));
const sequences = [
 {id:'vay',name:'Vân Du',industry:'Du lịch',cat:'travel',keywords:'tour biển vịnh núi thành phố hành trình nghỉ dưỡng',hint:'Chọn điểm đến để chuyển cảnh và xem hành trình riêng của từng nơi.',
 art:['travel0','travel1','travel3'], options:['Hạ Long','Ninh Bình','Sài Gòn'],
 notes:['Len qua những đảo đá, thả mái chèo trong làn nước lặng.','Đi thuyền trên sông, ghé ngôi đền nhỏ nép dưới vách núi.','Dạo phố từ chiều muộn đến khi những ô cửa sáng đèn.'],
 scene:`<div class="wordmark">VÂN DU.</div><div class="voyage"><small>VIỆT NAM · NHẬT KÝ ĐƯỜNG XA</small><h2 data-key="place">Hạ Long</h2><p data-key="note"></p></div><div class="ports" data-options></div>`},
 {id:'mono',name:'Mono Lab',industry:'Tai nghe & âm thanh',cat:'tech',keywords:'điện tử sản phẩm công nghệ âm nhạc thương mại điện tử',hint:'Chuyển giữa ba cấu hình để xem dải tần biến đổi. Mẫu chỉ mô phỏng hình ảnh, không phát âm thanh.',
 art:['sound3'],options:['Trầm','Cân bằng','Giọng nói'], initial:1,
 scene:`<div class="wordmark">MONO / LAB</div><div class="mono-copy"><h2>Pure<br>signal.</h2><div class="eq">${Array.from({length:21},(_,i)=>'<i style="--i:'+i+'"></i>').join('')}</div><small>CẤU HÌNH ÂM THANH</small><div data-options></div></div><b class="mono-mark">M–1</b>`},
 {id:'forme',name:'Forme',industry:'Thời trang',cat:'life',keywords:'quần áo lookbook bán lẻ boutique thời trang nữ',hint:'Vuốt để đổi bộ, chạm vào từng món để xem chất liệu, chọn cỡ và tính tổng.',
 art:['outfit0','outfit1','outfit2'],options:['Đỏ son','Nắng','Sương'],
 scene:`<div class="wordmark">FORME STUDIO</div><div class="season">LOOKBOOK<br>SAIGON</div><h2>FORME</h2><div class="swatch" data-options></div><p class="edition" data-key="edition">Đỏ son</p>`},
 {id:'ca-phe',name:'Tách',industry:'Quán cà phê',cat:'food',keywords:'coffee cafe quán nước trà sữa f&b',hint:'Kéo nút chỉnh độ đậm để xem tỷ lệ cà phê và nước thay đổi trong ly.',
 art:['coffee0'],scene:`<div class="wordmark">TÁCH. <span>COFFEE ROASTERY</span></div><div class="brew"><h2>Một tách<br>như ý.</h2><div class="recipe"><span class="cup"></span><div><label for="brew">Độ đậm <b data-key="brew">Vừa</b></label><input id="brew" type="range" min="1" max="5" value="3" aria-label="Độ đậm"><output data-key="recipe">18 g hạt · 270 ml nước</output></div></div></div><div class="stamp">RANG MỘC<br>• ĐÀ LẠT •</div>`},
 {id:'gian',name:'Gian',industry:'Bất động sản',cat:'design',keywords:'kiến trúc nội thất nhà ở biệt thự căn hộ bất động sản',hint:'Đi từ mặt tiền vào phòng khách rồi ra sân sau. Chạm vào điểm sáng để khám phá chi tiết từng không gian.',
 art:['gian0','gian1','gian2'],options:['Mặt tiền','Phòng khách','Hồ bơi'],
 notes:['Khung cửa kính cao đón ánh sáng qua những tán cây.','Gỗ sáng kết hợp linen cho góc đọc sách cạnh cửa sổ.','Khoảng hiên mở nối phòng sinh hoạt với mặt nước.'],
 scene:`<div class="wordmark">GIAN <span>ARCHITECTURE</span></div><div class="house-copy"><small>BIỆT THỰ VƯỜN</small><h2>Nhà trong cây</h2><div data-options></div></div><button class="spot" data-act="spot" aria-label="Chi tiết không gian" aria-expanded="false"><span>+</span></button><p class="spot-note" data-key="spot" hidden></p>`},
 {id:'apex',name:'Apex',industry:'Showroom ô tô',cat:'shop',keywords:'car xe hơi motor tốc độ xe thể thao showroom ô tô',hint:'Kéo thanh tốc độ để thay đổi hiệu ứng đường chạy và nhịp hiển thị trên đồng hồ mô phỏng.',
 art:['car0'],scene:`<div class="wordmark">APEX / GT</div><div class="track-lines">${'<i></i>'.repeat(7)}</div><div class="engine"><h2>APEX</h2><div class="dial"></div><output data-key="speed">86</output><small>KM/H</small><input type="range" min="0" max="160" value="86" aria-label="Tốc độ mô phỏng"></div>`},
 {id:'tulip',name:'Tiệm Tháng Tư',industry:'Hoa tươi',cat:'shop',keywords:'hoa cưới quà tặng bouquet shop bán lẻ giỏ hoa',hint:'Chọn bó hoa, viết lời nhắn và mở thiệp. Nội dung chỉ hiển thị trên thiết bị này.',
 art:['flower2','flower3','flower4'],options:['Rực rỡ','Tinh khôi','Dịu dàng'],
 scene:`<div class="wordmark">TIỆM THÁNG TƯ</div><div class="florist"><h2>Gửi hoa,<br>gửi thương.</h2><div data-options></div><div class="message-field"><input type="text" maxlength="75" placeholder="Một lời nhắn…" aria-label="Lời nhắn trên thiệp"><button data-act="card">Mở thiệp</button></div></div><button class="greeting" data-act="close-card" aria-label="Đóng thiệp" hidden><i>Tháng Tư</i><span data-key="greeting"></span><small>Đóng thiệp</small></button>`},
 {id:'pace',name:'Pace Club',industry:'Gym & thể thao',cat:'life',keywords:'fitness thể dục chạy yoga huấn luyện gym',hint:'Đi qua ba khu tập trong cảnh 3D theo nhịp cuộn, hoặc thử một hiệp 20 giây.',
 art:['gym2','gym0','gym3'],options:['Sức mạnh','Chạy bộ','Cơ bụng'],
 scene:`<div class="wordmark">PACE CLUB</div><div class="workout"><h2>MOVE<br>NOW.</h2><div data-options></div><div class="timer-panel"><button class="lime" data-act="timer">Bắt đầu</button><button data-act="reset">Đặt lại</button></div></div><div class="timer"><b data-key="remaining">20</b><small>GIÂY</small></div>`},
 {id:'lua',name:'Lụa',industry:'Spa & làm đẹp',cat:'life',keywords:'thẩm mỹ mỹ phẩm spa chăm sóc da beauty skincare',hint:'Thử chu trình buổi sáng hoặc buổi tối, rồi lật từng bước chăm sóc để xem minh họa.',
 art:['spa3','spa1','spa4'],options:['Buổi sáng','Buổi tối'],
 scene:`<div class="wordmark">Lụa.</div><div class="silk"><small>NGHI THỨC DƯỠNG DA</small><h2 data-key="skin">Một chút<br>ban mai.</h2><div data-options></div><button data-act="ritual" class="ritual"><span data-key="ritual">Làm sạch</span><span data-key="step">1 / 3</span><strong>Tiếp</strong></button></div><div class="silk-ring"></div>`},
 {id:'bep',name:'Bếp Vui',industry:'Nhà hàng',cat:'food',keywords:'ẩm thực ăn uống nhà hàng pizza thực đơn món ăn quán ăn f&b',hint:'Chạm vào từng món để xoay đĩa, xem nguyên liệu và giá minh họa.',
 art:['food2','food3','food4'],options:['Pizza','Mì Ý','Salad'],notes:['Cà chua, phô mai, xúc xích cay.','Nấm hương, kem tươi, tiêu đen.','Bơ, hạt, rau xanh và củ quả.'],
 scene:`<div class="wordmark">BẾP VUI / BISTRO</div><div class="menu-copy"><small>THỰC ĐƠN HÔM NAY</small><h2 data-key="dish">Pizza</h2><p data-key="note"></p><b data-key="cost">185.000 đ</b></div><div data-options></div>`},
 {id:'gom',name:'Gom',industry:'Tài chính',cat:'service',keywords:'fintech ngân hàng tiết kiệm kế toán tài chính ứng dụng',hint:'Kéo số tiền mỗi tháng và đổi kỳ hạn để xem tổng tiền tích lũy không tính lãi.',
 art:[],options:['6 tháng','12 tháng','24 tháng'],initial:1,
 scene:`<div class="wordmark">GOM.</div><div class="saver"><h2>Góp nhỏ.<br>Đi xa.</h2><label>Mỗi tháng <strong data-key="amount">2 triệu</strong><input aria-label="Số triệu đồng mỗi tháng" type="range" min="1" max="10" value="2"></label><div data-options></div></div><div class="credit"><small>TỔNG TÍCH LŨY</small><b data-key="balance">24 triệu</b><div class="chart">${'<i></i>'.repeat(12)}</div><p>VND · Không tính lãi</p></div>`},
 {id:'cau',name:'Chào!',industry:'Giáo dục',cat:'service',keywords:'tiếng anh giáo dục trường học ngoại ngữ khóa học luyện từ học tập',hint:'Lật thẻ để xem nghĩa, đọc câu ví dụ rồi thử từ tiếp theo.',
 art:['learn2'],scene:`<div class="wordmark">CHÀO! / ENGLISH CLUB</div><div class="study"><h2>Mỗi ngày<br>một từ.</h2><button data-act="word">Từ tiếp theo</button></div><button class="flash" data-act="flip"><span><small data-key="index">1 / 4</small><b data-key="term">Wander</b><em data-key="sample">We wander through the city.</em><strong data-key="flip">Lật thẻ</strong></span></button>`}
];
const characters = [
 {
  "id": "ram",
  "name": "RẦM Studio",
  "industry": "Thời trang đường phố",
  "cat": "life",
  "keywords": "nhân vật mèo thời trang sàn diễn áo khoác streetwear",
  "hint": "Mướp trên sàn diễn. Thử ba màu áo rồi cuộn xem cổ, túi và gấu.",
  "character": true
 },
 {
  "id": "chao",
  "name": "Chảo Lửa",
  "industry": "Bếp mì",
  "cat": "food",
  "keywords": "nhân vật rái cá ẩm thực đầu bếp nhà hàng món mì chảo",
  "hint": "Rái cá đảo mì trên bếp lửa. Chọn món và chỉnh độ cay.",
  "character": true
 },
 {
  "id": "bobong",
  "name": "Bơ Bông",
  "industry": "Tiệm bánh",
  "cat": "food",
  "keywords": "nhân vật thỏ tiệm bánh ngọt bơ quà tặng",
  "hint": "Thỏ Bông cán bột. Chọn ba chiếc và thử xếp hộp.",
  "character": true
 }
];
const jewelry={"id": "lua-bac", "name": "Lụa Bạc · Vòng Nước", "brand": "Lụa Bạc", "industry": "Trang sức", "cat": "shop", "keywords": "nhẫn bạc 925, trang sức, bán lẻ, cửa hàng, quay sản phẩm, chọn size", "hint": "Nhẫn bạc 925 xoay dưới ánh đèn; xem trên tay, chọn bản và thử giỏ hàng.", "path": "jewelry/lua-bac/index.html"};
const featured=["forme","lua-bac","bep","gian","vay"];
const allModels=[jewelry,...characters,...sequences,...archive,...newCollection];
const models=[...featured.map(id=>allModels.find(s=>s.id===id)).filter(Boolean),...allModels.filter(s=>!featured.includes(s.id))];

