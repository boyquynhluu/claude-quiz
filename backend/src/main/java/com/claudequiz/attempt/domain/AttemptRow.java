package com.claudequiz.attempt.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;

import java.time.LocalDateTime;

/** Kết quả truy vấn lịch sử làm bài. */
@Getter
@Setter
@Entity
public class AttemptRow {
    private Long id;
    private Long quizSetId;
    private String quizSetTitle;
    private AttemptMode mode;
    private Integer totalQuestions;
    private Integer timeLimitSeconds;
    private Integer answeredCount;
    private Integer correctCount;
    /** startedAt, submittedAt: giờ UTC. */
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
}
