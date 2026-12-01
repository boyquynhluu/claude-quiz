# Claude Quiz

Web ôn tập trắc nghiệm cho 2 bộ đề Claude Certified Architect. Toàn bộ chạy trong trình duyệt, nên deploy được miễn phí lên Vercel. Không có backend, không có database, không cần đăng nhập.

| Bộ đề | Nguồn | Số câu | Giải thích |
|---|---|---|---|
| CCAR-F — Claude Agent SDK Practice Quiz | `CCAR-F-quiz-questions.md` | 222 (162 luyện tập + 60 theo tình huống) | Có, cho từng phương án / từng câu |
| Claude Certified Architect Foundations Questions | `Claude_Certified_Architect_Foundations_Questions.docx` | 175 | Không |

## Tính năng

- **Chọn đề:** bộ đề, phần, số câu.
- **Hai chế độ:**
  - **Luyện tập:** biết đúng sai và xem giải thích ngay.
  - **Thi thử:** chấm khi nộp. Có thể đặt giới hạn 30/60/90/120 phút; hết giờ thì tự nộp.
- **Xáo trộn** câu hỏi và phương án.
- **Làm tiếp:** tiến độ được lưu.
- **Xem lại câu sai:** trang kết quả lọc câu sai hoặc bỏ trống, và có nút **làm lại câu sai**.
- **Ôn câu hay sai:** câu có lần trả lời gần nhất bị sai.
- **Tra cứu đáp án:** tìm theo từ khoá trong câu hỏi/phương án hoặc theo số câu (`#15`), hiện đáp án đúng và giải thích; có chế độ che đáp án để tự kiểm tra.
- **Thống kê theo phần:** độ phủ và độ chính xác của từng chủ đề.
- **Đánh dấu câu xem lại:** phím F.
- **Phím tắt:** 1–4 hoặc A–D để chọn, ← → để chuyển câu.
- **Báo lỗi câu hỏi:** mở GitHub issue điền sẵn, cần tài khoản GitHub.
- **Link "Tài liệu học"** trên header.

**Dữ liệu lưu ở đâu:** lịch sử nằm trong `localStorage` của trình duyệt. Đổi máy hoặc xoá dữ liệu trình duyệt là mất. Ở trang **Lịch sử → Sao lưu / khôi phục** có thể tải file `.json` để chuyển lịch sử sang máy khác.

## Chạy khi phát triển

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
npm run lint && npm run build
```

## Deploy lên Vercel (miễn phí)

1. Đăng nhập https://vercel.com bằng GitHub, chọn **Add New → Project** rồi import repo `claude-quiz`.
2. **Root Directory:** chọn `frontend`. Các cài đặt khác lấy từ `frontend/vercel.json`: Vite, `npm run build`, thư mục `dist`.
3. Bấm **Deploy**.

Từ lần đầu deploy trở đi:
- mỗi lần push lên `main`, Vercel tự deploy bản production;
- mỗi pull request có một link preview riêng.

`vercel.json` còn cấu hình:
- **SPA rewrite:** mở thẳng `/history` hay `/attempts/3` không bị 404;
- **Header bảo mật:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`;
- **Cache lâu dài** cho `/assets/`.

**Gắn domain riêng (tuỳ chọn):** vào Project → Settings → Domains và thêm domain. Sau đó tạo bản ghi DNS theo hướng dẫn Vercel hiển thị (CNAME `cname.vercel-dns.com` cho subdomain).

## Cập nhật bộ câu hỏi

`docs/` không nằm trong repo. Đặt các file nguồn vào `docs/`, rồi chạy:

```bash
python tools/import_docs.py      # ghi frontend/src/data/quiz-data.json
```

Commit file JSON vừa sinh. Id câu hỏi cố định theo số thứ tự câu: `setId * 100000 + số câu`. Lịch sử cũ vẫn khớp khi sửa nội dung câu, nhưng sẽ hỏng nếu đánh số lại câu.

## Lưu ý

**Đáp án nằm trong bundle:** ai mở DevTools cũng xem được. Đây là công cụ tự ôn, không phải phòng thi.
