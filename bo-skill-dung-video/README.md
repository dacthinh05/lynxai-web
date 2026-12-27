# Trang Dựng video

Trang là một tiệm băng đĩa: kệ hộp phim, một tivi đứng cho phim dọc, một tivi nằm cho phim ngang. Kệ, vỏ hộp, ván và tivi là các hình rời trong `tiem/`, CSS ghép lại. Thêm phim không phải vẽ lại hình nào, kệ tự dài ra.

## Thêm một phim

1. Bỏ ba tệp vào thư mục `anh/` ở gốc kho, thay `<mã>` bằng tên không dấu, nối bằng gạch ngang:
   - `b-bs-v-<mã>.mp4`: phim, khổ 9:16 (hoặc 16:9 nếu là phim ngang).
   - `b-bs-p-<mã>.webp`: bìa, cùng khổ với phim, rộng 720 điểm.
   - `b-bs-s-<mã>.vtt`: chỉ cần khi phim có phụ đề rời.
2. Thêm một dòng vào `rows` trong `phim.js`. Hộp đứng trên kệ đúng thứ tự dòng.

   ```js
   ['tiem-hoa','quay-that','ban-hang','Tiệm hoa','Năm giờ anh lấy nha',20,'Nhắc khách đặt hoa sớm.','Phim giúp tiệm việc gì.','Nguồn hình và nhạc.'],
   ```

   Thứ tự ô: mã, nhóm, ngành, nghề, tên phim, số giây, câu ngắn, phim giúp tiệm việc gì, nguồn. Phim có người thật nói thì thêm `true` ở cuối.
3. Chạy `python bo-skill-dung-video/soi-phim.py --bia`. Lệnh này soi đủ tệp, đúng số giây, đúng khổ, rồi tạo bìa thu nhỏ cho kệ.
4. Tăng số sau `phim.js?v=` trong `index.html` để máy khách tải danh sách mới.

Các nút lọc, ô tìm theo nghề, số tầng kệ và màu vỏ hộp tự tính từ danh sách.

## Mấy trường hợp khác

- **Phim ngang:** ghi nhóm `phim-ngang` thì hộp chỉ nằm ở kệ dưới tivi nằm. Phim ngang mà muốn có mặt cả trên kệ chính thì ghi nhóm khác và thêm mã vào `alsoWide`, kèm bìa đứng `b-bs-p-<mã>-doc.webp`.
- **Cất một phim:** đổi ô nhóm thành `''`. Tệp vẫn giữ.
- **Thay phim hay bìa mà giữ mã cũ:** tăng số của mã đó ở `editions`.
- **Dựng lại phim mà muốn tên tệp mới:** ghi tên mới của tệp phim vào `files`, mã và bìa giữ nguyên.
- **Phim mở màn:** dòng đầu tiên trong `rows`.
- **Phim có phụ đề rời:** thêm mã vào `vietSubs`.

## Neo đang được trang khác dùng

`#video-mau`, `#moi-lam-clip`, `#tu-dung`, `#bang-gia` (phần các cách mua), `#wishlist`, `#cai-dat`, `#phim-goi`, `#phim-ngang`, `#phim-hoat-hinh`, `#phim-quay-that`, `#phim-tieng-anh`, và `?mau=<mã>` mở thẳng một phim. Đừng đổi tên.

## Phông

Phudu (tiêu đề) chỉ có chữ hoa. Chữ "đ" của tiền phải bọc trong `<span class="dong">` để hiện chữ thường.
