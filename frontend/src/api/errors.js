/**
 * Lỗi nghiệp vụ, giữ mã kiểu HTTP để giao diện xử lý như trước:
 * 400 dữ liệu không hợp lệ, 404 không tìm thấy, 409 xung đột trạng thái (đã nộp, đã trả lời, hết giờ).
 */
export class ApiError extends Error {
  constructor(message, status, fieldErrors = null) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const badRequest = (message) => new ApiError(message, 400);
export const notFound = (message) => new ApiError(message, 404);
export const conflict = (message) => new ApiError(message, 409);
