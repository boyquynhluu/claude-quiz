package com.claudequiz.stats.service;

import com.claudequiz.quiz.dto.QuizSetSummary;
import com.claudequiz.quiz.service.QuizSetService;
import com.claudequiz.stats.dao.StatsDao;
import com.claudequiz.stats.domain.SectionStatRow;
import com.claudequiz.stats.domain.SectionTotalRow;
import com.claudequiz.stats.domain.WeakCountRow;
import com.claudequiz.stats.dto.StatsDtos.QuizSetStats;
import com.claudequiz.stats.dto.StatsDtos.SectionStats;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Thống kê kết quả của một người theo bộ đề và theo phần. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StatsService {

    private final StatsDao statsDao;
    private final QuizSetService quizSetService;

    public List<QuizSetStats> forOwner(String ownerKey) {
        Map<String, SectionStatRow> stats = statsDao.selectSectionStats(ownerKey).stream()
                .collect(Collectors.toMap(r -> key(r.getQuizSetId(), r.getSection()), Function.identity()));
        Map<Long, Long> weak = statsDao.selectWeakCounts(ownerKey).stream()
                .collect(Collectors.toMap(WeakCountRow::getQuizSetId, WeakCountRow::getWeakCount));
        Map<Long, List<SectionTotalRow>> totals = statsDao.selectSectionTotals().stream()
                .collect(Collectors.groupingBy(SectionTotalRow::getQuizSetId));

        List<QuizSetStats> result = new ArrayList<>();
        for (QuizSetSummary set : quizSetService.list()) {
            List<SectionStats> sections = totals.getOrDefault(set.id(), List.of()).stream()
                    .map(t -> toSection(t, stats.get(key(t.getQuizSetId(), t.getSection()))))
                    .toList();
            result.add(new QuizSetStats(set.id(), set.title(),
                    sections.stream().mapToLong(SectionStats::total).sum(),
                    sections.stream().mapToLong(SectionStats::covered).sum(),
                    sections.stream().mapToLong(SectionStats::answered).sum(),
                    sections.stream().mapToLong(SectionStats::correct).sum(),
                    weak.getOrDefault(set.id(), 0L), sections));
        }
        return result;
    }

    private static SectionStats toSection(SectionTotalRow total, SectionStatRow stat) {
        long count = nz(total.getTotal());
        if (stat == null) {
            return new SectionStats(total.getSection(), count, 0, 0, 0);
        }
        return new SectionStats(total.getSection(), count, nz(stat.getCovered()), nz(stat.getAnswered()),
                nz(stat.getCorrectCount()));
    }

    private static String key(Long quizSetId, String section) {
        return quizSetId + "|" + Objects.toString(section, "");
    }

    /** SUM/COUNT có thể trả NULL khi không có dòng. */
    private static long nz(Long value) {
        return value == null ? 0 : value;
    }
}
