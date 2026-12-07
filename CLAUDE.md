# Claude Quiz

Ứng dụng ôn trắc nghiệm cho các bộ đề trong `docs/`. **Frontend tĩnh, deploy lên Vercel**: không backend, không database, không đăng nhập. Đề thi đóng gói sẵn trong bundle; lượt làm bài, lịch sử, thống kê lưu trong `localStorage` của từng trình duyệt.

Bản trước (Spring Boot + MySQL, deploy EC2 bằng GitHub Actions/Jenkins) đã bị xoá; xem lịch sử git trước commit chuyển sang Vercel nếu cần lấy lại.

## Lệnh

```bash
cd frontend && npm install && npm run dev      # http://localhost:5173
cd frontend && npm run lint && npm run build
python tools/import_docs.py                    # sinh lại frontend/src/data/quiz-data.json từ docs/
```

## Cấu trúc

- `frontend/` — React 19 + Vite 8 + Tailwind 4 (JS, không TS). `vercel.json` (SPA rewrite, header bảo mật, cache `/assets/`).
  - `api/quiz.js`: "API" chạy trong trình duyệt, giữ chữ ký và dạng dữ liệu của backend cũ (`listQuizSets`, `startAttempt`, `getAttempt`, `listAttempts`, `answerQuestion`, `submitAttempt`, `getStats`), cộng `searchQuestions` cho trang Tra cứu (`/search`) và `listStudyQuestions` cho trang Học thuộc (`/study`). Hàm async, ném `ApiError` có `status` kiểu HTTP (400/404/409) để trang xử lý như trước.
  - `api/quizData.js`: tải lười `data/quiz-data.json` (chunk riêng) và dựng chỉ mục. `api/store.js`: đọc/ghi `localStorage` (`claude-quiz.data.v1`), sao lưu/khôi phục file JSON.
  - `hooks/useAsync`, `context/ToastContext`, `components/ui`, `pages/`.
- `tools/import_docs.py` — parser `.md` (định dạng CCAR-F) và `.docx`, chỉ dùng thư viện chuẩn Python, ghi `frontend/src/data/quiz-data.json`. Hiện chỉ còn bộ Foundations (`.docx`, id 2); bộ CCAR-F (id 1) đã gỡ.
- CI: `.github/workflows/ci.yml` chỉ lint + build. Deploy do Vercel Git integration tự làm khi push (`main` → production, PR → preview).

## Quy ước và lưu ý

- **Chỉ hiển thị đáp án khi được phép:** `option.correct/explanation` chỉ điền khi câu `revealed` (đã nộp, hoặc PRACTICE và câu đã trả lời). Dữ liệu vẫn nằm trong bundle, nên đây là trải nghiệm học chứ không chống gian lận; giữ quy tắc này khi sửa `api/quiz.js`. Ngoại lệ có chủ ý: `searchQuestions` (trang Tra cứu) và `listStudyQuestions` (trang Học thuộc, liệt kê mọi câu của một bộ kèm đáp án đúng) luôn trả đáp án và giải thích vì người dùng chủ động xem; cả hai trang có tuỳ chọn "Che đáp án".
- **Tra cứu:** không phân biệt hoa thường/dấu (`normalizeText`); mọi từ phải xuất hiện trong câu hỏi hoặc phương án, ưu tiên khớp trong câu hỏi và khớp nguyên cụm; `#15` / `câu 15` tìm theo số câu; tối đa 30 kết quả. Từ khoá và bộ đề lưu trên URL (`?q=&set=`).
- **"Đã được chấm công khai"** = câu PRACTICE đã trả lời, hoặc câu của bài EXAM đã nộp. Thống kê và "câu hay sai" chỉ tính loại này (`isGraded` trong `api/quiz.js`).
- **Câu hay sai** = câu có lần trả lời gần nhất (thứ tự: id lượt làm bài, rồi vị trí câu) bị sai; làm đúng lại thì câu rời danh sách.
- **Giới hạn giờ:** `answerQuestion` chặn sau `deadline` + 5 giây (409); `Countdown` tự nộp khi hết giờ, kể cả khi mở lại bài đã quá hạn. Nộp sau hạn vẫn được.
- **Chọn câu thi:** form "Làm bài" nhận chuỗi kiểu `1-20, 35` (`utils/questionRange.js`), gửi `questionNos` (số câu, không phải id) cho `startAttempt`; lọc cùng lúc với phần đề, rồi mới xáo và cắt theo "Số câu".
- PRACTICE: mỗi câu trả lời 1 lần (lần 2 → 409). EXAM: đổi đáp án tuỳ ý cho tới khi nộp.
- Thứ tự phương án của mỗi lượt lưu trong `optionOrder`; nhãn A/B/C/D đánh theo vị trí hiển thị. Giải thích trong file `.md` đôi khi nhắc chữ cái gốc ("unlike A ...") → mặc định không xáo phương án.
- **Id cố định:** `question.id = setId*100000 + questionNo`, `option.id = questionId*10 + thứ tự`. Lịch sử trong `localStorage` và file sao lưu tham chiếu các id này: sửa nội dung câu thì được, **không đánh số lại câu hay đổi thứ tự phương án** của câu đã có (sẽ làm sai lịch sử cũ). Mỗi mục trong `SETS` có `id` cố định: thêm bộ đề mới dùng id chưa từng dùng (≥ 3), gỡ bộ đề thì xoá mục, không đánh lại id các bộ còn lại. Lượt làm bài của bộ đã gỡ được ẩn khỏi Lịch sử và mở ra thì báo 404, nhưng vẫn nằm trong `localStorage` và file sao lưu.
- Đổi cấu trúc dữ liệu trong `localStorage`: tăng `VERSION` trong `api/store.js` và viết bước chuyển đổi, đừng làm mất lịch sử người dùng.
- Đánh dấu câu xem lại: `hooks/useFlags` (`claude-quiz.flags.<attemptId>`), được gộp vào file sao lưu.
- Báo lỗi câu hỏi: mở GitHub issue điền sẵn (`components/ReportButton.jsx`, hằng `ISSUE_URL`). Không có kho lưu báo lỗi riêng.
- Thời gian lưu dạng chuỗi ISO UTC; trình duyệt tự đổi sang giờ địa phương khi hiển thị.
