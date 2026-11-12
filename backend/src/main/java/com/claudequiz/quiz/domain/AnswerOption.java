package com.claudequiz.quiz.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;
import org.seasar.doma.Id;
import org.seasar.doma.Table;

@Getter
@Setter
@Entity
@Table(name = "answer_option")
public class AnswerOption {
    @Id
    private Long id;
    private Long questionId;
    private String label;
    private Integer sortOrder;
    private String content;
    private Boolean correct;
    private String explanation;
}
