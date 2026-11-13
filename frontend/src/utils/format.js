export const MODE_LABELS = { PRACTICE: 'Luyện tập', EXAM: 'Thi thử' };

const dateTimeFormat = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const relativeFormat = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' });

export function formatDateTime(value) {
  return value ? dateTimeFormat.format(new Date(value)) : '';
}

/** "5 phút trước", "hôm qua"...; quá 7 ngày thì hiện ngày giờ đầy đủ. */
export function formatRelative(value) {
  if (!value) return '';
  const diffSec = (new Date(value).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diffSec);
  if (abs < 60) return 'vừa xong';
  if (abs < 3600) return relativeFormat.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86400) return relativeFormat.format(Math.round(diffSec / 3600), 'hour');
  if (abs < 7 * 86400) return relativeFormat.format(Math.round(diffSec / 86400), 'day');
  return formatDateTime(value);
}

/** Khoảng thời gian giữa hai mốc, dạng "12 phút 5 giây". */
export function formatDuration(from, to) {
  if (!from || !to) return '';
  const total = Math.max(0, Math.round((new Date(to) - new Date(from)) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return `${h} giờ ${m} phút`;
  if (m) return `${m} phút ${s} giây`;
  return `${s} giây`;
}

/** Đã quá hạn nộp chưa (deadline dạng ISO, null = không giới hạn). */
export function isPastDeadline(deadline) {
  return Boolean(deadline) && new Date(deadline).getTime() <= Date.now();
}

export function percent(correct, total) {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}

/** Ngưỡng "đạt" chỉ để tô màu kết quả; chỉnh theo mục tiêu ôn tập của bạn. */
export const PASS_PERCENT = 70;

export function scoreTone(pct) {
  if (pct >= 85) return 'green';
  if (pct >= PASS_PERCENT) return 'brand';
  if (pct >= 50) return 'amber';
  return 'red';
}

export function scoreMessage(pct) {
  if (pct >= 90) return { title: 'Xuất sắc!', text: 'Bạn nắm rất chắc phần này.' };
  if (pct >= PASS_PERCENT) return { title: 'Đạt yêu cầu', text: 'Kết quả tốt, ôn thêm các câu sai để chắc hơn.' };
  if (pct >= 50) return { title: 'Sắp tới rồi', text: 'Đọc kỹ giải thích ở các câu sai rồi làm lại nhé.' };
  return { title: 'Cần ôn thêm', text: 'Hãy dùng chế độ Luyện tập để xem giải thích từng câu.' };
}
