package com.claudequiz.stats.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;

/** Kết quả trả lời của một người theo từng phần, chỉ tính đáp án đã được chấm công khai. */
@Getter
@Setter
@Entity
public class SectionStatRow {
    private Long quizSetId;
    private String section;
    /** Số lượt trả lời (một câu làm nhiều lần thì đếm nhiều lần). */
    private Long answered;
    private Long correctCount;
    /** Số câu khác nhau đã từng trả lời. */
    private Long covered;
}
