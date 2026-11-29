/**
 * Lưu lượt làm bài trong localStorage của trình duyệt. Mỗi trình duyệt là một "người dùng":
 * không có server, nên xoá dữ liệu trang web hoặc đổi máy là mất lịch sử (trừ khi đã sao lưu).
 *
 * Cấu trúc:
 *   { version: 1, nextAttemptId, attempts: [ { id, quizSetId, mode, totalQuestions, timeLimitSeconds,
 *       startedAt, submittedAt, correctCount,
 *       questions: [ { questionId, position, optionOrder: [optionId], selectedOptionId, correct } ] } ] }
 * Thời gian lưu dạng chuỗi ISO (UTC).
 */
import { ApiError } from './errors.js';

const STORAGE_KEY = 'claude-quiz.data.v1';
const FLAGS_PREFIX = 'claude-quiz.flags.';
const VERSION = 1;

/** Dùng khi localStorage bị chặn (chế độ riêng tư, chính sách trình duyệt): chỉ sống trong phiên này. */
let memoryFallback = null;

const emptyStore = () => ({ version: VERSION, nextAttemptId: 1, attempts: [] });

function isValidStore(s) {
  return (
    s && typeof s === 'object' && s.version === VERSION && Number.isInteger(s.nextAttemptId) && Array.isArray(s.attempts)
  );
}

export function readStore() {
  if (memoryFallback) return structuredClone(memoryFallback);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    return isValidStore(parsed) ? parsed : emptyStore();
  } catch {
    return emptyStore();
  }
}

export function writeStore(store) {
  if (memoryFallback) {
    memoryFallback = structuredClone(store);
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    if (err?.name === 'QuotaExceededError') {
      throw new ApiError('Bộ nhớ trình duyệt đã đầy. Hãy sao lưu rồi xoá bớt lịch sử cũ.', 507);
    }
    // localStorage không dùng được: chuyển sang lưu tạm trong bộ nhớ
    memoryFallback = structuredClone(store);
  }
}

/** Đọc, sửa, ghi trong một bước. Trả về giá trị fn trả về. */
export function updateStore(fn) {
  const store = readStore();
  const result = fn(store);
  writeStore(store);
  return result;
}

/* ---------- Sao lưu / khôi phục (thay cho "mã khôi phục" của bản có server) ---------- */

function readFlags() {
  const flags = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(FLAGS_PREFIX)) flags[key.slice(FLAGS_PREFIX.length)] = JSON.parse(localStorage.getItem(key));
    }
  } catch {
    // bỏ qua: đánh dấu xem lại không quan trọng bằng lịch sử
  }
  return flags;
}

/** Toàn bộ dữ liệu cá nhân dưới dạng chuỗi JSON để tải về. */
export function exportBackup() {
  return JSON.stringify({ app: 'claude-quiz', exportedAt: new Date().toISOString(), data: readStore(), flags: readFlags() });
}

/** Ghi đè dữ liệu hiện tại bằng nội dung file sao lưu. Trả về số lượt làm bài đã khôi phục. */
export function importBackup(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ApiError('File không phải JSON hợp lệ', 400);
  }
  if (parsed?.app !== 'claude-quiz' || !isValidStore(parsed.data)) {
    throw new ApiError('File không phải bản sao lưu của Claude Quiz', 400);
  }
  writeStore(parsed.data);
  try {
    // Đánh dấu cũ gắn với id lượt làm bài cũ, có thể trùng id trong dữ liệu mới: xoá trước
    const stale = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(FLAGS_PREFIX)) stale.push(key);
    }
    stale.forEach((key) => localStorage.removeItem(key));
    for (const [attemptId, ids] of Object.entries(parsed.flags ?? {})) {
      if (/^\d+$/.test(attemptId) && Array.isArray(ids)) {
        localStorage.setItem(FLAGS_PREFIX + attemptId, JSON.stringify(ids.filter(Number.isInteger)));
      }
    }
  } catch {
    // không khôi phục được đánh dấu: lịch sử vẫn đã được ghi
  }
  return parsed.data.attempts.length;
}
