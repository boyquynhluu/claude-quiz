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
     * Bắt đầu lượt làm bài. Nếu có {@code retryOfAttemptId} thì chỉ lấy các câu sai hoặc bỏ trống của lượt đó.
     * {@code questionCount} = null nghĩa là lấy hết.
     */
    public record StartAttemptRequest(
            @NotNull(message = "Chưa chọn đề") Long quizSetId,
            @NotNull(message = "Chưa chọn chế độ") AttemptMode mode,
            @Min(value = 1, message = "Số câu tối thiểu là 1")
            @Max(value = 1000, message = "Số câu tối đa là 1000") Integer questionCount,
            Boolean shuffleQuestions,
            Boolean shuffleOptions,
            @Size(max = 255) String section,
            Long retryOfAttemptId) {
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
                                 Instant submittedAt) {
    }

    public record AttemptDetail(AttemptSummary summary, List<QuestionView> questions) {
    }
}
