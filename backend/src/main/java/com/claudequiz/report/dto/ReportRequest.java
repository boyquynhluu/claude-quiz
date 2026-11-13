package com.claudequiz.report.dto;

import com.claudequiz.report.domain.ReportReason;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ReportRequest(
        @NotNull(message = "Chưa chọn loại lỗi") ReportReason reason,
        @Size(max = 1000, message = "Ghi chú tối đa 1000 ký tự") String note) {
}
