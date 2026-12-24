# Mã dựng hình 3D

Các tệp ở đây dựng hình cho sáu mẫu Kín Studio, Lối R1, Gốm Mộc, Hạt Đậm, Gian và Afterlight. Mọi hình khối và vân bề mặt đều sinh từ code, không tải mô hình hay ảnh ngoài.

Gốm Mộc, Gian, Hạt Đậm và Afterlight đã chuyển sang ảnh chụp thật (`../nguon-anh/`). `gom-moc.py`, `gian.py`, `so_co_la.py`, `hat-dam.py`, `hat-dam-be.py` và `afterlight.py` chỉ còn để tham khảo, `xuat-web.py` không xuất bốn mẫu này nữa.

| Tệp | Việc |
|---|---|
| `chung.py` | Hàm dùng chung: vật liệu, ánh sáng, máy quay |
| `so_co_la.py`, `kinh.py` | Khối thanh sô-cô-la và gọng Mạch 02, dùng lại ở nhiều cảnh |
| `kinh-kin.py`, `loi-xe.py`, `gom-moc.py`, `hat-dam.py`, `gian.py`, `afterlight.py` | Ảnh đầu trang của từng mẫu |
| `hat-dam-be.py` | 61 khung bẻ thanh theo cuộn và ba ảnh vị |
| `kinh-kin-xoay.py` | 153 ảnh xoay (3 màu gọng x 3 tròng x 17 góc), ba ảnh cận, phim xem trước |
| `xuat-khoi.cjs` | Xuất khối xe từ `camera-model.js` của Lối R1 để ảnh đầu trang đúng chiếc xe trong trang |
| `xuat-web.py` | Cắt khung, nén WebP, ghép phim xem trước của Kín Studio |
| `quay-trang.py` | Chụp poster và phim xem trước Lối R1 từ trang đang chạy |

Thứ tự: chạy từng cảnh `python <cảnh>.py <thư mục PNG> <số mẫu> 100`, rồi `python xuat-web.py <thư mục PNG>`, sau cùng là `quay-trang.py <địa chỉ máy chủ>`.

Cần Python có `bpy` 4.5, Node, Pillow, ffmpeg. `quay-trang.py` cần thêm Playwright và Chrome.
