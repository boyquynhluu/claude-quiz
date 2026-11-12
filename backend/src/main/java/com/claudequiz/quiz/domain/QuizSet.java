package com.claudequiz.quiz.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;
import org.seasar.doma.Id;
import org.seasar.doma.Table;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "quiz_set")
public class QuizSet {
    @Id
    private Long id;
    private String code;
    private String title;
    private String description;
    private String sourceFile;
    private LocalDateTime createdAt;
}
