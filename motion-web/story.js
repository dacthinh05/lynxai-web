'use strict';
const stories = {
  "vay": {
    "kicker": "Vân Du · Sổ tay đi chơi",
    "heading": "Bạn rảnh được mấy tiếng?",
    "intro": "Ba tiếng đủ để đi bộ một vòng Sài Gòn lúc lên đèn. Nếu trống cả ngày, thử xuống thuyền ở Ninh Bình. Giá dưới đây tính cho một người, từ điểm hẹn.",
    "offersTitle": "Chọn chuyến theo quỹ thời gian",
    "offers": [
      {
        "label": "Hạ Long · 6 giờ",
        "title": "Một ngày trên vịnh",
        "copy": "Gặp nhau ở bến lúc 9 giờ. Tàu đưa nhóm ra vịnh ăn trưa, sau đó ghé chỗ chèo kayak đôi.",
        "image": "travel0",
        "meta": "1.290.000 đ · Có bữa trưa"
      },
      {
        "label": "Ninh Bình · 8 giờ",
        "title": "Qua hang, ghé đền",
        "copy": "Đi thuyền buổi sáng, nghỉ ăn cơm ở chân núi. Chiều đạp xe theo đường làng, qua mấy ruộng lúa rồi về bến.",
        "image": "travel1",
        "meta": "890.000 đ · Gồm xe đạp"
      },
      {
        "label": "Sài Gòn · 3 giờ",
        "title": "Phố cũ, đèn mới",
        "copy": "Hẹn trước Bưu điện Thành phố lúc 16 giờ. Đi bộ qua đường sách, uống cà phê rồi ra bờ sông đón gió.",
        "image": "travel3",
        "meta": "350.000 đ · Gồm một món nước"
      }
    ],
    "stepsTitle": "Sáu tiếng ở Hạ Long",
    "steps": [
      {
        "cue": "09:00 · Bến tàu",
        "title": "Để hành lý lại bờ",
        "copy": "Gửi vali ở quầy, mang theo một túi nhỏ đựng đồ khô. Hướng dẫn viên phát áo phao trước khi cả nhóm lên tàu."
      },
      {
        "cue": "11:30 · Trên vịnh",
        "title": "Ăn trưa ngoài boong",
        "copy": "Tàu dừng gần cụm đảo đá. Bếp dọn cá kho, canh chua và rau luộc theo bàn bốn người."
      },
      {
        "cue": "13:00 · Kayak",
        "title": "Đổi tàu lớn lấy thuyền đôi",
        "copy": "Chèo cùng bạn trong khoảng 40 phút hoặc ngồi lại trên boong ngắm vịnh. Tàu về đến bến lúc 15 giờ."
      }
    ],
    "faqsTitle": "Trước khi xếp đồ",
    "faqs": [
      {
        "q": "Đi một mình có được không?",
        "a": "Có. Nhóm tối đa tám người. Nếu muốn chèo đôi, bạn có thể ghép thuyền với một bạn khác trong đoàn."
      },
      {
        "q": "Giá có tính xe từ Hà Nội không?",
        "a": "Chưa. Chuyến Hạ Long bắt đầu và kết thúc tại bến. Chuyến Ninh Bình đón khách tại bến thuyền địa phương."
      },
      {
        "q": "Nếu trời mưa thì sao?",
        "a": "Trời mưa nhẹ, đoàn chuyển bữa trưa vào khoang. Nếu bến tạm đóng, chuyến đi được dời sang ngày khác."
      }
    ]
  },
  "forme": {
    "kicker": "Forme Studio · Sài Gòn",
    "heading": "Mặc gì cho buổi hẹn sau giờ làm?",
    "intro": "Chiếc áo khoác đen vẫn có thể đi ăn tối. Chỉ cần thêm một mảng đỏ ở cổ áo. Hai bộ còn lại dành cho hôm bạn muốn mặc một màu từ đầu đến chân.",
    "offersTitle": "Ba bộ phối trong tủ",
    "offers": [
      {
        "label": "Đỏ son · F01",
        "title": "Áo khoác vai xuôi",
        "copy": "Dáng rộng đủ chỗ cho một lớp áo dệt kim mỏng. Khăn xếp nếp màu đỏ son là phụ kiện bán riêng.",
        "image": "outfit0",
        "meta": "1.180.000 đ · S / M / L"
      },
      {
        "label": "Nắng · F02",
        "title": "Bộ vàng nghệ",
        "copy": "Áo ngắn ngang hông đi cùng quần cạp cao. Hai túi xéo đủ sâu để cất điện thoại khi đi bộ.",
        "image": "outfit1",
        "meta": "1.490.000 đ · XS đến XL"
      },
      {
        "label": "Sương · F03",
        "title": "Đầm xanh cổ sơ mi",
        "copy": "Hàng nút chạy dọc thân, đai rời cùng màu. Tháo đai để mặc suông hoặc thắt lệch sang một bên.",
        "image": "outfit2",
        "meta": "980.000 đ · S / M / L"
      }
    ],
    "stepsTitle": "Đo chiếc đầm Sương ở nhà",
    "steps": [
      {
        "cue": "01 · Ngang ngực",
        "title": "Lấy một chiếc đầm vừa người",
        "copy": "Cài hết nút và trải phẳng lên bàn. Đo thẳng từ nách bên này sang nách bên kia, không kéo căng vải."
      },
      {
        "cue": "02 · Chọn cỡ",
        "title": "So với rập của Forme",
        "copy": "Ngang ngực thành phẩm của S là 46 cm, M là 48 cm và L là 50 cm. Đây là số đo khi trải phẳng, không phải số đo vòng ngực."
      },
      {
        "cue": "03 · Dài đầm",
        "title": "Ướm thử trước gương",
        "copy": "Đặt đầu thước ở vai, sát chân cổ. Tà đầm cỡ M cách điểm này 114 cm. Cỡ S ngắn hơn 2 cm, cỡ L dài hơn 2 cm."
      }
    ],
    "faqsTitle": "Chuyện thử đồ",
    "faqs": [
      {
        "q": "Áo và quần bộ Nắng có được chọn khác cỡ?",
        "a": "Được. Ví dụ, bạn có thể phối áo S với quần M. Giá ghi cho cả bộ hai món."
      },
      {
        "q": "Đầm có cần thắt đai mới vừa không?",
        "a": "Không. Thân đầm cắt suông, đai chỉ dùng để nhấn eo. Khi tháo ra, bạn có thể luồn đai qua quai túi làm khăn."
      }
    ]
  },
  "ca-phe": {
    "kicker": "Tách · Quầy rang Đà Lạt",
    "heading": "Có người thích vị chua của cam.",
    "intro": "Có người đến quán chỉ vì mùi hạt rang quyện với sữa nóng. Ở Tách, ba ly này bắt đầu từ ba mẻ rang khác nhau.",
    "offersTitle": "Hôm nay quầy pha gì?",
    "offers": [
      {
        "label": "Rang vừa · Có sữa",
        "title": "Latte hạt dẻ",
        "copy": "Một phần espresso, sữa nóng và lớp bọt mỏng. Mùi gợi hạt dẻ đến từ cà phê rang, không thêm siro.",
        "image": "coffee0",
        "meta": "52.000 đ · 220 ml"
      },
      {
        "label": "Rang đậm · Uống lạnh",
        "title": "Nâu đá",
        "copy": "Phin nhỏ giọt trực tiếp vào ly có sẵn sữa đặc. Quầy để đá riêng để bạn khuấy tan sữa trước.",
        "image": "coffee1",
        "meta": "39.000 đ · 180 ml"
      },
      {
        "label": "Rang sáng · Pha tay",
        "title": "Cầu Đất lọc giấy",
        "copy": "Lúc còn nóng có mùi vỏ cam. Đợi vài phút cho cà phê bớt nóng, bạn sẽ thấy vị ngọt nhẹ ở cuối ngụm.",
        "image": "coffee3",
        "meta": "65.000 đ · 18 g hạt"
      }
    ],
    "stepsTitle": "Pha tay mức Vừa với 270 ml nước",
    "steps": [
      {
        "cue": "00:00 · 50 ml",
        "title": "Cho bột nở đều",
        "copy": "Tráng giấy lọc, bỏ phần nước tráng. Cho 18 g cà phê xay vừa vào phễu. Rót 50 ml nước nóng, chờ 30 giây."
      },
      {
        "cue": "00:30 · Thêm 120 ml",
        "title": "Rót vòng nhỏ",
        "copy": "Bắt đầu từ giữa phễu, rót chậm ra ngoài rồi quay về tâm. Dừng ở mốc 170 ml."
      },
      {
        "cue": "01:20 · Thêm 100 ml",
        "title": "Đủ 270 ml thì dừng",
        "copy": "Rót nốt 100 ml. Chờ nước chảy hết, nhấc phễu ra và xoay nhẹ bình trước khi chia cà phê ra ly."
      }
    ],
    "faqsTitle": "Hỏi người đứng quầy",
    "faqs": [
      {
        "q": "Đổi độ đậm thì có thêm nước không?",
        "a": "Lượng nước giữ ở 270 ml. Mỗi nấc trên thanh kéo thêm 2 g cà phê, từ 14 g ở mức Nhẹ đến 22 g ở mức Rất đậm."
      },
      {
        "q": "Vì sao ly thành phẩm ít hơn 270 ml?",
        "a": "270 ml là lượng nước rót vào phễu. Bã và giấy lọc giữ lại một phần nước sau khi pha."
      }
    ]
  },
  "gian": {
    "kicker": "Gian · Công trình chọn lọc",
    "heading": "Xây quanh thứ đã có sẵn.",
    "intro": "Một gốc cây, một mặt hồ, một hàng dừa. Gian vẽ từ những thứ đã ở trên đất trước khi có bản vẽ. Ba công trình dưới đây nằm ở ba nơi khác nhau.",
    "offersTitle": "Ba công trình",
    "offers": [
      {
        "label": "01 · Nhà ở",
        "title": "Nhà trong cây",
        "copy": "Nhà lùi sau gốc cây có sẵn trên đất. Mặt ngoài ốp gỗ sẫm, chừa một dải cửa kính để ánh đèn hắt ra bãi cỏ.",
        "image": "nhavuon0",
        "meta": "Hai tầng · 240 m²"
      },
      {
        "label": "02 · Cải tạo",
        "title": "Phòng nhìn hồ",
        "copy": "Ván gỗ mộc chạy dọc hai bên phòng khách. Cuối phòng là kính, nên ngồi ở sofa nào cũng thấy mặt nước.",
        "image": "nhavuon1",
        "meta": "Phòng khách · 38 m²"
      },
      {
        "label": "03 · Khu nghỉ",
        "title": "Hồ vườn dừa",
        "copy": "Ghế nằm xếp dọc bờ hồ, sau lưng là hàng dừa. Đèn âm nước tự bật khi trời sẩm tối.",
        "image": "nhavuon2",
        "meta": "Mặt nước · 150 m²"
      }
    ],
    "stepsTitle": "Mỗi nơi giữ lại một thứ",
    "steps": [
      {
        "cue": "Nhà trong cây",
        "title": "Giữ gốc cây",
        "copy": "Từ cổng, thân cây che bớt mặt nhà. Đi thêm vài bước trên cỏ, hiên kính sáng đèn mới hiện ra trọn vẹn."
      },
      {
        "cue": "Phòng nhìn hồ",
        "title": "Giữ mặt nước ngang tầm mắt",
        "copy": "Sofa được chọn lưng thấp. Từ chỗ ngồi, mắt chỉ lướt qua lưng ghế rồi chạm ngay vào mặt hồ ngoài kính."
      },
      {
        "cue": "Hồ vườn dừa",
        "title": "Giữ hàng dừa",
        "copy": "Bờ hồ lát đá uốn theo hàng dừa có sẵn. Đèn dưới nước đủ sáng để không cần thêm cột đèn trong vườn."
      }
    ],
    "faqsTitle": "Hỏi trước khi vẽ",
    "faqs": [
      {
        "q": "Ba công trình có ở cùng một chỗ không?",
        "a": "Không. Đó là một nhà ở, một phòng khách cải tạo và một hồ bơi khu nghỉ, ở ba nơi khác nhau."
      },
      {
        "q": "Gian có nhận sửa một phòng không?",
        "a": "Trong mẫu này thì có, như Phòng nhìn hồ. Gian là văn phòng giả định, trang không nhận yêu cầu thật."
      }
    ]
  },
  "tulip": {
    "kicker": "Tiệm Tháng Tư · Hoa theo mùa",
    "heading": "Bó này bạn định tặng ai?",
    "intro": "Nếu người nhận đi xe máy, tiệm gói gọn để đặt vừa giỏ. Còn nếu mang đến nhà bạn ăn tối, chọn bình tulip để mở giấy ra là đặt được lên bàn.",
    "offersTitle": "Hoa cho ba dịp",
    "offers": [
      {
        "label": "Rực rỡ · Mừng nhà mới",
        "title": "Một ô cửa đầy nắng",
        "copy": "Mười hai cành hoa đủ sắc, xen vài bông vàng tươi. Bó xòe rộng, buộc dây hai vòng để tháo giấy ra vẫn giữ dáng.",
        "image": "flower2",
        "meta": "480.000 đ · Rộng 35 cm"
      },
      {
        "label": "Tinh khôi · Hẹn ăn tối",
        "title": "Tulip trong bình thấp",
        "copy": "Chín cành tulip hồng, cắt lệch nhau vài phân. Bình thủy tinh thấp để hai người ngồi đối diện vẫn nhìn thấy nhau.",
        "image": "flower3",
        "meta": "560.000 đ · Gồm bình"
      },
      {
        "label": "Dịu dàng · Ngày thường",
        "title": "Mấy bông hồng cho mẹ",
        "copy": "Bảy cành hồng phấn, bọc một lớp giấy mờ. Tiệm chừa cuống dài để mẹ tự cắt theo chiếc bình hay dùng ở nhà.",
        "image": "flower4",
        "meta": "320.000 đ · Bó nhỏ"
      }
    ],
    "stepsTitle": "Viết một tấm thiệp cho mẹ",
    "steps": [
      {
        "cue": "Dòng đầu · Người nhận",
        "title": "Cứ gọi như ở nhà",
        "copy": "“Mẹ ơi,” là đủ. Nếu viết cho bạn thân, thử mở đầu bằng cái tên chỉ hai người dùng."
      },
      {
        "cue": "Dòng giữa · Kỷ niệm",
        "title": "Nhắc đến một món đồ quen",
        "copy": "“Con nhớ cái bình xanh bên cửa sổ.” Một chiếc bình cụ thể làm bó hoa này khác hẳn bó hoa gửi cho người khác."
      },
      {
        "cue": "Dòng cuối · Lời hẹn",
        "title": "Để mẹ biết khi nào con về",
        "copy": "Thử gõ vào thiệp: “Mẹ ơi, con nhớ cái bình xanh bên cửa sổ. Chủ nhật con về cắm hoa nhé!”"
      }
    ],
    "faqsTitle": "Trước khi mở thiệp",
    "faqs": [
      {
        "q": "Thiệp viết được mấy chữ?",
        "a": "Ô lời nhắn nhận tối đa 75 ký tự, kể cả khoảng trắng. Chạm vào thiệp đang mở để quay lại sửa."
      },
      {
        "q": "Mở thiệp có gửi đi luôn không?",
        "a": "Không. Đây là bản xem thử trên máy của bạn. Tiệm chưa nhận đơn và không hỏi địa chỉ người nhận."
      }
    ]
  },
  "lua": {
    "kicker": "Lụa · Bàn chăm sóc da",
    "heading": "Trên kệ chỉ cần để vừa tay.",
    "intro": "Bên trái là những món dùng khi thức dậy. Bên phải là đồ tẩy trang và rửa mặt buổi tối. Hũ kem dưỡng đặt ở giữa vì cả hai buổi đều dùng đến.",
    "offersTitle": "Ba món hay mở nắp",
    "offers": [
      {
        "label": "Sáng và tối · 120 ml",
        "title": "Gel rửa mặt Mây",
        "copy": "Chai có vòi nhấn, chất gel trong. Trên kệ của Lụa, Mây đứng sát bồn rửa, cạnh chiếc khăn mặt nhỏ.",
        "image": "spa1",
        "meta": "265.000 đ · Chai có vòi"
      },
      {
        "label": "Buổi tối · 80 ml",
        "title": "Dầu tẩy trang Trà",
        "copy": "Dầu lỏng đựng trong chai nâu. Trên thẻ buổi tối, bạn sẽ gặp Trà trước bước rửa mặt với gel.",
        "image": "spa3",
        "meta": "325.000 đ · Chai thủy tinh"
      },
      {
        "label": "Sáng và tối · 45 g",
        "title": "Kem dưỡng Bông",
        "copy": "Chất kem mềm, đựng trong hũ miệng rộng có thìa nhỏ. Một hũ đặt trên bàn, một hộp cỡ 10 g để mang đi xa.",
        "image": "spa4",
        "meta": "395.000 đ · Hũ 45 g"
      }
    ],
    "stepsTitle": "Một ngày trên bàn trang điểm",
    "steps": [
      {
        "cue": "07:00 · Buổi sáng",
        "title": "Bắt đầu ở bồn rửa",
        "copy": "Mở thẻ Buổi sáng và chạm Tiếp để chuyển từ Làm sạch sang Dưỡng ẩm. Kem chống nắng nằm ở thẻ cuối."
      },
      {
        "cue": "21:00 · Buổi tối",
        "title": "Đổi chai đầu tiên",
        "copy": "Chọn Buổi tối. Chuỗi thẻ trở về bước một, lần này mở đầu bằng Tẩy trang, sau đó mới đến Rửa mặt."
      },
      {
        "cue": "21:10 · Bước cuối",
        "title": "Trở lại hũ kem ở giữa",
        "copy": "Thẻ Dưỡng ẩm khép lại buổi tối. Buổi sáng, chính thẻ này nằm ở vị trí thứ hai."
      }
    ],
    "faqsTitle": "Trong túi đồ của Lụa",
    "faqs": [
      {
        "q": "Có bán kèm kem chống nắng không?",
        "a": "Ba món minh họa ở đây được tính giá riêng, chưa có kem chống nắng. Thẻ buổi sáng dành sẵn một vị trí cho sản phẩm bạn đang dùng."
      },
      {
        "q": "Các mốc giờ có bắt buộc không?",
        "a": "Không. Đây là lịch mẫu để xem hai chuỗi thẻ khác nhau ở đâu. Cách dùng từng sản phẩm nằm trên nhãn của sản phẩm đó."
      }
    ]
  },
  "bep": {
    "kicker": "Bếp Vui · Thực đơn tối",
    "heading": "Gọi một đĩa để giữa bàn nhé?",
    "intro": "Pizza ra lò được cắt sẵn sáu miếng. Nếu muốn vừa ăn vừa nói chuyện, gọi thêm đĩa salad và xin bếp để sốt riêng.",
    "offersTitle": "Trong bếp có gì?",
    "offers": [
      {
        "label": "Lò nướng · 28 cm",
        "title": "Pizza phô mai nướng",
        "copy": "Đế mỏng, viền phồng, phủ sốt cà chua và ba loại phô mai. Bếp nướng thêm một phút cuối để mặt phô mai xém vàng.",
        "image": "food2",
        "meta": "185.000 đ · 6 miếng"
      },
      {
        "label": "Chảo nóng · Một phần",
        "title": "Mì Ý nấm hương",
        "copy": "Nấm được áp chảo trước khi cho kem tươi vào. Mì trộn ngay trong chảo, thêm tiêu đen lúc dọn ra bàn.",
        "image": "food3",
        "meta": "145.000 đ · 1 đĩa"
      },
      {
        "label": "Bếp lạnh · Để chia",
        "title": "Salad bơ và hạt",
        "copy": "Rau xanh, củ quả cắt miếng và bơ chín. Hạt rang để riêng trong chén nhỏ, ăn đến đâu rắc đến đó.",
        "image": "food4",
        "meta": "95.000 đ · 1 tô"
      }
    ],
    "stepsTitle": "Tính nhanh cho bữa tối ba người",
    "steps": [
      {
        "cue": "95.000 đ · Mở đầu",
        "title": "Gọi một tô salad",
        "copy": "Mỗi người lấy một ít rau và bơ. Nhờ bếp mang sốt ra cùng lúc với ba chiếc đĩa nhỏ."
      },
      {
        "cue": "280.000 đ · Thêm pizza",
        "title": "Chia đều sáu miếng",
        "copy": "Một chiếc pizza thêm 185.000 đ. Bàn ba người vừa đủ hai miếng mỗi người, vẫn còn chỗ cho món mì."
      },
      {
        "cue": "425.000 đ · Đủ ba món",
        "title": "Đợi mì nóng rồi chia",
        "copy": "Thêm một đĩa mì 145.000 đ. Chia cả bàn ra khoảng 142.000 đ mỗi người, chưa tính đồ uống."
      }
    ],
    "faqsTitle": "Trước khi gọi món",
    "faqs": [
      {
        "q": "Món nào có sữa hay các loại hạt?",
        "a": "Pizza có phô mai, mì có kem tươi, salad đi cùng hạt rang. Bếp dùng chung khu sơ chế nên tách riêng một nguyên liệu không loại trừ tiếp xúc chéo."
      },
      {
        "q": "Hai người gọi pizza và mì thì hết bao nhiêu?",
        "a": "Một pizza 185.000 đ cộng một đĩa mì 145.000 đ là 330.000 đ, tức 165.000 đ mỗi người nếu chia đều."
      }
    ]
  },
  "cau": {
    "kicker": "Chào! · English Club",
    "heading": "Kể một buổi đi dạo bằng bốn từ.",
    "intro": "Wander, bloom, breeze và glow. Thử ghép bốn từ trên thẻ vào câu chuyện bắt đầu ở công viên và kết thúc dưới phố đèn lồng.",
    "offersTitle": "Đọc thành tiếng từng cảnh",
    "offers": [
      {
        "label": "Wander · Động từ",
        "title": "Đi dạo không định trước lối",
        "copy": "“We wander through the park.” Chúng mình đi dạo quanh công viên. Thử đổi “the park” thành tên một nơi bạn hay ghé.",
        "image": "learn2",
        "meta": "Cụm từ · wander through"
      },
      {
        "label": "Bloom + breeze · Hai từ",
        "title": "Một cơn gió qua vườn",
        "copy": "“The roses bloom. A light breeze moves the leaves.” Hoa hồng nở. Một làn gió nhẹ lay những chiếc lá.",
        "image": "learn3",
        "meta": "Cụm từ · a light breeze"
      },
      {
        "label": "Glow · Động từ",
        "title": "Khi trời vừa tối",
        "copy": "“Lanterns glow above the street.” Đèn lồng tỏa sáng trên phố. Nếu chỉ có một chiếc đèn, hãy nói “A lantern glows.”",
        "image": "",
        "meta": "Một chiếc · glows"
      }
    ],
    "stepsTitle": "Thử kể lại mà không nhìn thẻ",
    "steps": [
      {
        "cue": "16:00 · Công viên",
        "title": "Điền một động từ",
        "copy": "“We ___ through the park.” Hai người đi bộ thong thả, chưa quyết định sẽ rẽ về đâu."
      },
      {
        "cue": "17:00 · Vườn hồng",
        "title": "Tìm hai từ còn thiếu",
        "copy": "“The roses ___. A cool ___ moves the leaves.” Chỗ trống đầu là việc bông hoa làm, chỗ sau là thứ làm lá rung."
      },
      {
        "cue": "18:00 · Phố nhỏ",
        "title": "Đổi từ nhiều sang một",
        "copy": "“The lanterns ___.” Bây giờ thử kể lại câu đó với một chiếc đèn: “One lantern ___.”"
      }
    ],
    "faqsTitle": "Mở đáp án",
    "faqs": [
      {
        "q": "Câu ở công viên và vườn hồng điền gì?",
        "a": "We wander through the park. The roses bloom. A cool breeze moves the leaves. Trong câu cuối, “breeze” là danh từ, còn “moves” mới là động từ."
      },
      {
        "q": "Tại sao lúc là glow, lúc lại là glows?",
        "a": "The lanterns glow. One lantern glows. Ở thì hiện tại đơn, chủ ngữ số ít “one lantern” đi với động từ thêm đuôi s."
      }
    ]
  }
};

