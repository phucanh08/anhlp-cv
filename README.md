# Profile và CV của Lê Phúc Anh

| Trang | Tiếng Anh | Tiếng Việt |
|---|---|---|
| Profile | https://profile.anhlp.com/en/ | https://profile.anhlp.com/vi/, cũng hiện ở https://profile.anhlp.com/ |
| CV | https://profile.anhlp.com/cv/ | https://profile.anhlp.com/cv/vi/ |

HTML được sinh sẵn rồi commit. GitHub Pages đăng nhánh `main`, push là lên site.

## Sửa và xem trên máy

Cần [uv](https://docs.astral.sh/uv/). Thư viện đã khóa phiên bản trong `tools/build.py.lock`.

```bash
uv run --script tools/build.py   # sinh lại site
python3 tools/check.py           # kiểm link, ảnh, heading, sơ đồ
python3 -m http.server 8000      # mở http://localhost:8000/vi/
```

| Muốn sửa | Sửa ở đâu |
|---|---|
| Chữ của dự án và Lab | `tools/content.py`, cả bản `en` và `vi` |
| Trang chủ tiếng Việt | `tools/vi/home.html` |
| Sơ yếu lý lịch, danh sách, trang 404, khung bài viết tiếng Việt | `tools/site_vi.py`, `tools/vi/post.html` |
| Giao diện tiếng Việt | `assets/vi/` |
| Giao diện tiếng Anh (thiết kế cũ) | `assets/site.css` |
| Khung trang tiếng Anh, metadata, RSS | `tools/build.py` |
| Bài viết | `content/writing/` |
| CV | `cv/`, viết tay. Sửa một bản thì sửa cả bản còn lại. Khối `web-only` không xuất hiện khi in |

Đừng sửa trực tiếp HTML ngoài `cv/`, lần build sau sẽ ghi đè.

## Viết bài

1. Tạo `content/writing/<ten-bai>.md`. Tên tệp là phần cuối của URL: chữ thường không dấu, số và gạch nối.
2. Viết front matter rồi tới nội dung. Không cần `# Tiêu đề` trong bài vì trang tự hiện.
3. Chạy build và check, xem thử, rồi commit cả tệp nguồn và HTML.

```yaml
---
title: "Tên bài"
description: "Một câu, dùng cho danh sách, RSS và kết quả tìm kiếm."
lang: vi
topic: ai-agents
tags: [Một nhãn, Nhãn khác]
status: draft
date: 2026-12-30
updated:
translation:
project: alp
---
```

| Trường | Giá trị |
|---|---|
| `topic` | `engineering`, `ai-agents`, `systems`, `research`, `thoughts` |
| `status` | `draft` thì không lên site. `published` thì bắt buộc có `date` |
| `translation` | Tên bài ở ngôn ngữ kia, hai bài trỏ vào nhau. Để trống nếu không có |
| `project` | Dự án liên quan, ví dụ `alp`. Có thể để trống |

Repo này công khai: bản nháp đã push thì người khác vẫn đọc được.

Ngoài Markdown thường, bài viết dùng được:

- Bảng, khối code có tô màu, chú thích cuối trang `[^1]`.
- Ghi chú: `> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`.
- Ảnh đặt trong `content/writing/<ten-bai>/`: `![Mô tả ảnh](anh.webp "Chú thích")`. Tệp SVG được chèn thẳng vào trang nên đổi màu theo nền.
- Sơ đồ mermaid: giữ khối `mermaid` trong bài và đặt hình vẽ sẵn `so-do-1.svg`, `so-do-2.svg`... trong thư mục ảnh của bài, theo thứ tự. Đoạn chữ nghiêng ngay dưới khối là chú thích. `check.py` báo lỗi nếu hình thiếu hoặc thừa nút, nhãn, mũi tên.

Đổi tên bài đã đăng thì thêm tên cũ vào `MOVED` trong `tools/build.py` để link cũ tự chuyển sang link mới. Neo tiếng Anh, món đồ cạnh tiêu đề và thanh trong bảng của từng bài khai báo ở cuối `tools/site_vi.py`.

Bài bị xóa, đổi tên hoặc chuyển về `draft` thì lần build sau tự gỡ HTML, RSS và ảnh của nó, dựa trên danh sách trong `tools/outputs.txt`.
