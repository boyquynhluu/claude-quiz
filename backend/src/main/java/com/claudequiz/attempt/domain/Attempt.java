package com.claudequiz.attempt.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;
import org.seasar.doma.GeneratedValue;
import org.seasar.doma.GenerationType;
import org.seasar.doma.Id;
import org.seasar.doma.Table;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "attempt")
public class Attempt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long quizSetId;
    private AttemptMode mode;
    private Integer totalQuestions;
    private Integer correctCount;
    /** startedAt, submittedAt: giờ UTC. */
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;

    public boolean isSubmitted() {
        return submittedAt != null;
    }
}
