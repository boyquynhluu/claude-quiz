package com.claudequiz.attempt.dto;

import com.claudequiz.attempt.domain.AttemptMode;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class AttemptDtos {

    private AttemptDtos() {
    }

    /**
     * Bắt đầu lượt làm bài. Nguồn câu hỏi (chọn tối đa một):
     * <ul>
     *   <li>{@code retryOfAttemptId}: các câu sai hoặc bỏ trống của lượt đó;</li>
     *   <li>{@code weakOnly = true}: các câu "hay sai" — lần trả lời gần nhất (đã được chấm) bị sai;</li>
     *   <li>mặc định: toàn bộ đề, lọc theo {@code section} nếu có.</li>
     * </ul>
     * {@code questionCount} = null nghĩa là lấy hết. {@code timeLimitMinutes} chỉ dùng với chế độ EXAM.
     */
    public record StartAttemptRequest(
            @NotNull(message = "Chưa chọn đề") Long quizSetId,
            @NotNull(message = "Chưa chọn chế độ") AttemptMode mode,
            @Min(value = 1, message = "Số câu tối thiểu là 1")
            @Max(value = 1000, message = "Số câu tối đa là 1000") Integer questionCount,
            Boolean shuffleQuestions,
            Boolean shuffleOptions,
            @Size(max = 255) String section,
            Long retryOfAttemptId,
            Boolean weakOnly,
            @Min(value = 1, message = "Thời gian tối thiểu là 1 phút")
            @Max(value = 300, message = "Thời gian tối đa là 300 phút") Integer timeLimitMinutes) {
    }

    public record AnswerRequest(
            @NotNull(message = "Thiếu câu hỏi") Long questionId,
            @NotNull(message = "Chưa chọn đáp án") Long optionId) {
    }

    /** correct và explanation chỉ có khi câu đã được chấm. */
    public record OptionView(Long id, String label, String content, Boolean correct, String explanation) {
    }

    public record QuestionView(int position, Long questionId, int questionNo, String section, String content,
                               List<OptionView> options, Long selectedOptionId, boolean revealed, Boolean correct,
                               String explanation) {
    }

    public record AttemptSummary(Long id, Long quizSetId, String quizSetTitle, AttemptMode mode, int totalQuestions,
                                 int answeredCount, Integer correctCount, Instant startedAt,
                                 Instant submittedAt, Instant deadline) {
    }

    public record AttemptDetail(AttemptSummary summary, List<QuestionView> questions) {
    }
}
