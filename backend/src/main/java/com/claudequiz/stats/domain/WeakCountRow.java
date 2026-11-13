package com.claudequiz.stats.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;

/** Số câu "hay sai" của một người theo bộ đề. */
@Getter
@Setter
@Entity
public class WeakCountRow {
    private Long quizSetId;
    private Long weakCount;
}
