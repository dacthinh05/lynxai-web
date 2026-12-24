# Ảnh hiện kèm khi gửi link mẫu qua Zalo

0. Mẫu viết bằng tiếng Anh thì thêm một dòng vào `TIENG_ANH` để chữ trên ảnh và thẻ ra tiếng Anh.
1. Mẫu mới phải có dòng trong `shelfRows` (`app.js`) và trong `nguon-anh/ten-mau.json`, trang phải có thẻ `description`. Rồi chạy `python motion-web/nguon-anh/anh-gui-link.py <mẫu>`: lệnh tự chụp trang, dựng `gui-link/<mẫu>-1.jpg` và gắn đủ thẻ og, twitter.
2. Mở ảnh ra xem. Cảnh chưa đẹp thì chỉnh số giây chờ ở `GIAY`. Ảnh đã đưa lên mạng mà muốn đổi thì tăng số ở `BAN` để ra tên tệp mới, vì Zalo giữ ảnh cũ theo tên.
3. Chạy `python motion-web/kiem/the-gui-link.py`, đạt thì commit cả ảnh lẫn trang.
