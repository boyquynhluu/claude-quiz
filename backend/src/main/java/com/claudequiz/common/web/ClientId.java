package com.claudequiz.common.web;

/**
 * Định danh ẩn danh của người dùng, do trình duyệt tự sinh (UUID trong localStorage) và gửi qua header
 * {@value #HEADER}. Không phải xác thực: chỉ để tách dữ liệu giữa những người cùng dùng app.
 * Khai báo làm tham số method controller để nhận giá trị đã kiểm tra định dạng.
 */
public record ClientId(String value) {

    public static final String HEADER = "X-Client-Id";
}
