package com.claudequiz.quiz.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;

/** Một phần (section) của một bộ đề. */
@Getter
@Setter
@Entity
public class QuizSetSectionRow {
    private Long quizSetId;
    private String section;
}
