/**
 * Định danh ẩn danh của trình duyệt này, gửi kèm mọi request qua header X-Client-Id.
 * Backend dùng nó để mỗi người chỉ thấy lượt làm bài của mình. Không phải đăng nhập:
 * xoá dữ liệu trang web hoặc đổi trình duyệt/máy là thành người mới.
 */
const STORAGE_KEY = 'claude-quiz.client-id';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let cached = null;

/** UUID v4. crypto.randomUUID chỉ có trong secure context (HTTPS/localhost), nên có phương án dự phòng. */
function newUuid() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function isValidClientId(value) {
  return UUID_RE.test(String(value ?? '').trim().toLowerCase());
}

/**
 * Chuyển sang dùng một mã khác (mã khôi phục từ trình duyệt khác). Trả về false nếu mã sai định dạng.
 * Gọi xong nên tải lại trang để mọi dữ liệu được lấy theo mã mới.
 */
export function setClientId(value) {
  const id = String(value ?? '').trim().toLowerCase();
  if (!UUID_RE.test(id)) return false;
  cached = id;
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // localStorage bị chặn: mã mới chỉ dùng được trong phiên này
  }
  return true;
}

export function getClientId() {
  if (cached) return cached;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && UUID_RE.test(stored)) {
      cached = stored;
      return cached;
    }
    cached = newUuid();
    localStorage.setItem(STORAGE_KEY, cached);
  } catch {
    // localStorage bị chặn (chế độ riêng tư, chính sách trình duyệt): dùng định danh tạm cho phiên này
    cached ??= newUuid();
  }
  return cached;
}
