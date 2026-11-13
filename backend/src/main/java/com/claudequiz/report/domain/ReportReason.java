package com.claudequiz.report.domain;

public enum ReportReason {
    /** Đáp án được đánh dấu đúng có vẻ sai. */
    WRONG_ANSWER,
    /** Đề hoặc phương án khó hiểu, mơ hồ. */
    UNCLEAR,
    /** Lỗi chính tả, định dạng. */
    TYPO,
    OTHER
}
