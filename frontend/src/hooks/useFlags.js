import { useState } from 'react';

function storageKey(attemptId) {
  return `claude-quiz.flags.${attemptId}`;
}

function load(attemptId) {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey(attemptId)) ?? '[]');
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
}

/**
 * Các câu người làm bài đánh dấu "xem lại" trong một lượt làm bài.
 * Chỉ là ghi chú cá nhân trên trình duyệt (localStorage), không gửi lên server.
 */
export function useFlags(attemptId) {
  const [flags, setFlags] = useState(() => load(attemptId));

  const toggle = (questionId) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      try {
        localStorage.setItem(storageKey(attemptId), JSON.stringify([...next]));
      } catch {
        // localStorage bị chặn: đánh dấu vẫn dùng được trong phiên hiện tại
      }
      return next;
    });
  };

  return { flags, toggle };
}
