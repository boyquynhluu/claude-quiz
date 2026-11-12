# Claude Quiz

Web ôn tập trắc nghiệm cho 2 bộ đề trong `docs/`:

| Bộ đề | Nguồn | Số câu | Giải thích |
|---|---|---|---|
| CCAR-F — Claude Agent SDK Practice Quiz | `CCAR-F-quiz-questions.md` | 222 (162 luyện tập + 60 theo tình huống) | Có, cho từng phương án / từng câu |
| Claude Certified Architect Foundations Questions | `Claude_Certified_Architect_Foundations_Questions.docx` | 175 | Không |

Tính năng: chọn bộ đề, phần, số câu; chế độ **Luyện tập** (biết đúng sai và xem giải thích ngay) hoặc **Thi thử** (chấm khi nộp); xáo trộn câu và phương án; lưu tiến độ để làm tiếp; trang kết quả lọc câu sai hoặc bỏ trống; **làm lại câu sai**; lịch sử làm bài; phím tắt 1–4/A–D và ← →.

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

## Triển khai

Chép `infra/.env.example` thành `infra/.env`, điền `DOMAIN` và các mật khẩu. Trỏ DNS của domain về server và mở cổng 80, 443. Sau đó chạy:

```bash
docker compose -f infra/docker-compose.prod.yml --env-file infra/.env up -d --build
```

Caddy là cổng vào duy nhất: tự cấp và gia hạn chứng chỉ HTTPS (Let's Encrypt), rồi chuyển request vào nginx (`web`). MySQL và backend không mở cổng ra ngoài. Nginx giới hạn 10 request/giây cho mỗi IP với `/api/` (cho vượt tạm thời tới 30), vượt quá sẽ trả 429. Log của mỗi container giới hạn 5 × 10 MB.

**Backup** trước mỗi lần deploy có migration mới:

```bash
docker compose -f infra/docker-compose.prod.yml --env-file infra/.env exec -T mysql \
  sh -c 'mysqldump -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' > backup-$(date +%F).sql
```

## Dữ liệu câu hỏi

`tools/import_docs.py` đọc `docs/` và sinh `backend/src/main/resources/db/migration/V2__seed_quiz_data.sql`. Script kiểm tra mỗi câu có ít nhất 2 phương án và đúng 1 đáp án đúng. Xem `CLAUDE.md` về cách cập nhật câu hỏi sau khi đã chạy migration.
