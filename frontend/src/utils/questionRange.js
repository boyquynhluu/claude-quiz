/**
 * Đọc chuỗi chọn câu kiểu "1-20, 35, 50-60" thành danh sách số câu (tăng dần, không trùng).
 * Phân cách bằng dấu phẩy, chấm phẩy hoặc khoảng trắng; khoảng dùng "-" hoặc "–".
 * Trả về { nos: null } khi để trống (= tất cả câu), { error } khi sai cú pháp hoặc vượt số câu của bộ đề.
 */
export function parseQuestionRange(text, maxNo) {
  const parts = text
    .replace(/\s*[-–—]\s*/g, '-')
    .split(/[,;\s]+/)
    .filter(Boolean);
  if (parts.length === 0) return { nos: null };

  const nos = new Set();
  for (const part of parts) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) return { error: `“${part}” không hợp lệ, hãy nhập dạng 1-20, 35` };
    const from = Number(m[1]);
    const to = m[2] != null ? Number(m[2]) : from;
    if (from < 1 || to < 1) return { error: 'Số câu bắt đầu từ 1' };
    if (from > to) return { error: `Khoảng “${part}” bị ngược, hãy viết ${to}-${from}` };
    if (to > maxNo) return { error: `Bộ đề chỉ có câu 1 đến ${maxNo}` };
    for (let n = from; n <= to; n++) nos.add(n);
  }
  return { nos: [...nos].sort((a, b) => a - b) };
}
