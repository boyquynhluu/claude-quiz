# Claude Quiz

Web ôn tập trắc nghiệm cho 2 bộ đề trong `docs/`:

| Bộ đề | Nguồn | Số câu | Giải thích |
|---|---|---|---|
| CCAR-F — Claude Agent SDK Practice Quiz | `CCAR-F-quiz-questions.md` | 222 (162 luyện tập + 60 theo tình huống) | Có, cho từng phương án / từng câu |
| Claude Certified Architect Foundations Questions | `Claude_Certified_Architect_Foundations_Questions.docx` | 175 | Không |

Tính năng: chọn bộ đề, phần, số câu; chế độ **Luyện tập** (biết đúng sai và xem giải thích ngay) hoặc **Thi thử** (chấm khi nộp); xáo trộn câu và phương án; lưu tiến độ để làm tiếp; trang kết quả lọc câu sai hoặc bỏ trống; **làm lại câu sai**; lịch sử làm bài; phím tắt 1–4/A–D và ← →.

Thêm:
- **Ôn câu hay sai**: luyện riêng các câu có lần trả lời gần nhất bị sai.
- **Thống kê theo phần**: độ phủ, độ chính xác từng chủ đề, chỉ ra phần yếu nhất.
- **Thi thử có giới hạn giờ** (30/60/90/120 phút): hết giờ tự nộp, đáp án sau hạn không được tính.
- **Đánh dấu câu xem lại** (phím F) và hộp thoại nộp bài liệt kê câu bỏ trống, câu đã đánh dấu.
- **Báo lỗi câu hỏi** (đáp án sai, đề không rõ, lỗi chính tả).

**Lịch sử gắn với trình duyệt**: mỗi trình duyệt có một mã ẩn danh, không cần đăng nhập. Đổi máy hoặc trình duyệt thì dùng **Mã khôi phục** ở trang Lịch sử để mang lịch sử theo. Ai có mã đều xem được lịch sử đó.

## Chạy nhanh bằng Docker

```bash
docker compose -f infra/docker-compose.dev.yml up -d --build
```

Mở http://localhost:8095

## Chạy khi phát triển

Cần Java 21, Maven 3.8+, Node 20.19+ (hoặc 22.12+), Docker.

```bash
docker compose -f infra/docker-compose.dev.yml up -d mysql
cd backend && mvn spring-boot:run
cd frontend && npm install && npm run dev     # http://localhost:5173
```

Kiểm tra:

```bash
cd backend && mvn verify                     # cần Docker (Testcontainers)
cd frontend && npm run lint && npm run build
```

Bật pre-commit hook một lần sau khi `git init`. Bước `chmod` cần thiết vì file tạo trên Windows được git ghi là không có quyền thực thi, nên hook sẽ không chạy trên Linux và macOS:

```bash
git config core.hooksPath .githooks
git add .githooks/pre-commit && git update-index --chmod=+x .githooks/pre-commit
```

## Triển khai (AWS EC2)

Push vào `main` → CI xanh → workflow **Deploy** build image lên GHCR rồi SSH vào EC2 chạy `deploy.sh` (backup DB → pull → up → chờ healthy). HTTPS do Caddy tự cấp.

Hướng dẫn từng bước (tạo EC2, security group, domain, `.env`, GitHub Secrets, rollback, backup/restore): **[infra/ec2/README.md](infra/ec2/README.md)**.

Thử cấu hình prod ngay trên máy (build tại chỗ, không cần GHCR):

```bash
cp infra/.env.example infra/.env   # điền mật khẩu, DOMAIN=localhost, IMAGE_REGISTRY=local, IMAGE_TAG=dev
docker compose -f infra/docker-compose.prod.yml -f infra/docker-compose.build.yml --env-file infra/.env up -d --build
```

## Dữ liệu câu hỏi

`tools/import_docs.py` đọc `docs/` và sinh `backend/src/main/resources/db/migration/V2__seed_quiz_data.sql`. Script kiểm tra mỗi câu có ít nhất 2 phương án và đúng 1 đáp án đúng. Xem `CLAUDE.md` về cách cập nhật câu hỏi sau khi đã chạy migration.
