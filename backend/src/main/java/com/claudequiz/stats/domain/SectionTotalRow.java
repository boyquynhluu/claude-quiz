package com.claudequiz.stats.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;

/** Số câu của từng phần trong từng bộ đề (section = null: đề không chia phần). */
@Getter
@Setter
@Entity
public class SectionTotalRow {
    private Long quizSetId;
    private String section;
    private Long total;
}
