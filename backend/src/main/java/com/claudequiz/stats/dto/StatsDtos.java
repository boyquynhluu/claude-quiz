package com.claudequiz.stats.dto;

import java.util.List;

public final class StatsDtos {

    private StatsDtos() {
    }

    /**
     * Số liệu một phần; section = null khi đề không chia phần.
     * total: số câu của phần; covered: số câu khác nhau đã trả lời; answered/correct: số lượt trả lời và lượt đúng.
     */
    public record SectionStats(String section, long total, long covered, long answered, long correct) {
    }

    public record QuizSetStats(Long quizSetId, String title, long total, long covered, long answered, long correct,
                               long weakCount, List<SectionStats> sections) {
    }
}
