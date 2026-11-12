package com.claudequiz.quiz.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;

/** Kết quả truy vấn danh sách đề kèm số câu. */
@Getter
@Setter
@Entity
public class QuizSetRow {
    private Long id;
    private String code;
    private String title;
    private String description;
    private Long questionCount;
    private Long explainedCount;
}
