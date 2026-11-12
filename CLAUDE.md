# Claude Quiz

Ứng dụng ôn trắc nghiệm cho các bộ đề trong `docs/`. Một vai trò người dùng, không đăng nhập; lịch sử làm bài dùng chung.

## Lệnh

```bash
docker compose -f infra/docker-compose.dev.yml up -d mysql   # MySQL dev ở 127.0.0.1:3310
cd backend && mvn spring-boot:run                            # API ở :8090 (profile dev)
cd frontend && npm install && npm run dev                    # http://localhost:5173, proxy /api → :8090

cd backend && mvn verify             # test chạy MySQL thật bằng Testcontainers → cần Docker đang chạy
cd frontend && npm run lint && npm run build

docker compose -f infra/docker-compose.dev.yml up -d --build # cả stack: web http://localhost:8095
python tools/import_docs.py          # sinh lại V2__seed_quiz_data.sql từ docs/
```

Cổng dev: 3306/3307/8080/8081 trên máy này đã bị project khác dùng, nên project này chọn 3310 (MySQL), 8090 (API), 8095 (web).

## Cấu trúc

- `backend/` — Spring Boot 4.1, Java 21, Doma 3 (`doma-spring-boot-starter` tự cấu hình `Config`), Flyway, MySQL 8.4.
  - `common/`: `ApiResponse`, `ErrorResponse`, `ApiException` (+ `notFound/badRequest/conflict`), `GlobalExceptionHandler`, `ConfigAutowireable`, `HealthController`.
  - `quiz/`: bộ đề (`quiz_set`), câu hỏi (`question`), phương án (`answer_option`); chỉ đọc.
  - `attempt/`: lượt làm bài (`attempt`, `attempt_question`) — bắt đầu, trả lời, nộp, lịch sử, làm lại câu sai.
  - SQL Doma: `src/main/resources/META-INF/com/claudequiz/<module>/dao/<Dao>/<method>.sql`.
- `frontend/` — React 19 + Vite 8 + Tailwind 4 (JS, không TS). `api/` (axios, bóc vỏ `{success,data}`), `hooks/useAsync`, `context/ToastContext`, `components/ui`, `pages/`.
- `tools/import_docs.py` — parser `.md` (CCAR-F) và `.docx`, chỉ dùng thư viện chuẩn Python.
- `infra/` — compose dev/prod. Nginx nằm trong image frontend (`frontend/nginx.conf` + `security-headers.conf`) và proxy `/api` sang `backend:8080`. Ở prod có thêm Caddy (`infra/Caddyfile`) đứng trước để terminate HTTPS, cần biến `DOMAIN`.

## API

| Method | Path | Ghi chú |
|---|---|---|
| GET | `/api/health` | walking skeleton, trả số bộ đề |
| GET | `/api/quiz-sets` | kèm `questionCount`, `hasExplanations`, `sections` |
| POST | `/api/attempts` | `{quizSetId, mode: PRACTICE\|EXAM, questionCount?, section?, shuffleQuestions?, shuffleOptions?, retryOfAttemptId?}` |
| GET | `/api/attempts?quizSetId=` | 50 lượt gần nhất |
| GET | `/api/attempts/{id}` | chi tiết; đáp án/giải thích chỉ có khi câu đã `revealed` |
| PUT | `/api/attempts/{id}/answers` | `{questionId, optionId}` |
| POST | `/api/attempts/{id}/submit` | chấm điểm; nộp lần 2 → 409 |

## Quy ước và lưu ý

- **Không lộ đáp án trước khi được phép:** `OptionView.correct/explanation` chỉ điền khi `revealed` (đã nộp, hoặc chế độ PRACTICE và câu đã trả lời). Giữ nguyên quy tắc này khi thêm API.
- PRACTICE: mỗi câu trả lời 1 lần (lần 2 → 409). EXAM: đổi đáp án tuỳ ý cho tới khi nộp.
- Thứ tự câu và phương án của mỗi lượt lưu trong `attempt_question.option_order`; nhãn A/B/C/D đánh theo vị trí hiển thị.
- Giải thích trong file `.md` đôi khi nhắc chữ cái gốc ("unlike A ...") → mặc định không xáo phương án.
- Jackson 3 (Boot 4) báo lỗi khi thiếu trường primitive trong body → DTO request dùng `Boolean`/`Integer`, không dùng `boolean`/`int`.
- **Thời gian:** cột `DATETIME` lưu giờ UTC, lấy qua bean `Clock` (`TimeConfig`), không dùng `LocalDateTime.now()` trống. DTO trả `Instant` (JSON có `Z`) để trình duyệt tự đổi sang giờ địa phương.
- Controller không gọi DAO trực tiếp, kể cả `HealthController`; đi qua service.
- Nginx: mọi `location` có `add_header` phải `include /etc/nginx/snippets/security-headers.conf`, vì nginx không kế thừa `add_header` của cấp `server`. `/api/` bị giới hạn 10 request/giây cho mỗi IP.
- Flyway tắt `placeholder-replacement` vì nội dung câu hỏi có chuỗi `${...}`.
- Doma: điều kiện `/*%if*/` phải nằm *bên trong* mệnh đề `where`.
- Id seed cố định: `question.id = setId*100000 + questionNo`, `answer_option.id = questionId*10 + thứ tự`.

## Cập nhật bộ câu hỏi

`V2__seed_quiz_data.sql` sinh từ `docs/` và **không sửa sau khi đã chạy** ở môi trường nào (Flyway checksum). Thêm bộ đề mới: thêm mục vào `SETS` trong `tools/import_docs.py`, cho script ghi ra migration mới (`V3__...`) chỉ chứa bộ đề đó. Sửa câu hỏi cũ: viết migration `UPDATE` riêng, không xoá câu đã có trong `attempt_question`.
