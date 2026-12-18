# Dữ liệu công khai của Lynx AI

Lối vào cho người dùng và trợ lý AI. Không cần tài khoản để đọc.

| Danh mục | Giao diện | Dữ liệu |
| --- | --- | --- |
| Skill và công cụ | [Kho Skill](https://lynxai.vn/kho-skill/) | [skills.json](https://lynxai.vn/du-lieu/skills.json) |
| Repo đã chọn lọc | [Kho Repo](https://lynxai.vn/kho-repo/) | [repos.json](https://lynxai.vn/du-lieu/repos.json) |
| Danh sách hướng dẫn | [Bài viết](https://lynxai.vn/bai-viet/) | [llms.txt](https://lynxai.vn/llms.txt) |

Dùng `GET` hoặc `HEAD`. Hai tệp JSON chứa danh sách đầy đủ, không có máy chủ tìm kiếm: lọc ở phía bạn. `cap_nhat` là ngày của danh sách, `tong` là số mục. Kho Skill dùng mảng `muc` (mỗi mục có `ma`, `ten`, `loai`, `chu_de`, `link` và `ngay_kiem`). Kho Repo dùng mảng `repo` (mỗi mục có `ten`, `chu_de`, `link` và `ngay_do_sao`). `link` là nguồn tham khảo, không phải lời mời cài đặt. Ưu tiên link nguồn và ghi rõ ngày kiểm nếu trích dẫn.

- [ARD 1.0](https://lynxai.vn/.well-known/ai-catalog.json) mô tả skill do Lynx AI soạn, không phải danh mục máy chủ MCP. Có [đường dẫn ARD tương đương](https://lynxai.vn/.well-known/ard.json).
- [Agent Skills index](https://lynxai.vn/.well-known/agent-skills/index.json) theo bản đề xuất 0.2.0, có SHA-256 của [skill tra cứu Kho Lynx AI](https://lynxai.vn/.well-known/agent-skills/lynxai-public-catalog/SKILL.txt). Skill bên thứ ba vẫn thuộc tác giả gốc, không nằm trong gói này.
- WebMCP ở [trang dữ liệu](https://lynxai.vn/cho-agent/) chỉ đăng ký tính năng tìm trong Kho Skill nếu trình duyệt hỗ trợ. Công cụ lọc trong trình duyệt sau khi tải một tệp JSON công khai; không gửi từ khóa qua mạng hoặc đọc mục đã lưu, ghi chú và tài khoản. Không có WebMCP thì mở Kho Skill và tìm như bình thường.

Đây là bản Markdown có URL riêng. Trang HTML không đổi định dạng theo tiêu đề `Accept`. Website chưa công bố API Catalog RFC 9727, máy chủ MCP từ xa hay bản ghi DNS-AID. Không suy ra quyền huấn luyện hoặc sử dụng nội dung từ danh mục này; [robots.txt](https://lynxai.vn/robots.txt) không đổi.
