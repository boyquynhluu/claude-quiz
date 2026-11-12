package com.claudequiz.quiz.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;
import org.seasar.doma.Id;
import org.seasar.doma.Table;

@Getter
@Setter
@Entity
@Table(name = "question")
public class Question {
    @Id
    private Long id;
    private Long quizSetId;
    private Integer questionNo;
    private String section;
    private String content;
    private String explanation;
}
