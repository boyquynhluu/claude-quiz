package com.claudequiz.quiz.service;

import com.claudequiz.common.exception.ApiException;
import com.claudequiz.quiz.dao.QuizSetDao;
import com.claudequiz.quiz.domain.QuizSet;
import com.claudequiz.quiz.domain.QuizSetSectionRow;
import com.claudequiz.quiz.dto.QuizSetSummary;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class QuizSetService {

    private final QuizSetDao quizSetDao;

    public List<QuizSetSummary> list() {
        Map<Long, List<String>> sections = quizSetDao.selectAllSections().stream()
                .collect(Collectors.groupingBy(QuizSetSectionRow::getQuizSetId,
                        Collectors.mapping(QuizSetSectionRow::getSection, Collectors.toList())));
        return quizSetDao.selectAllWithCount().stream()
                .map(r -> new QuizSetSummary(r.getId(), r.getCode(), r.getTitle(), r.getDescription(),
                        r.getQuestionCount(), r.getExplainedCount() != null && r.getExplainedCount() > 0,
                        sections.getOrDefault(r.getId(), List.of())))
                .toList();
    }

    public QuizSet get(Long id) {
        return quizSetDao.selectById(id).orElseThrow(() -> ApiException.notFound("Không tìm thấy đề trắc nghiệm"));
    }

    public long count() {
        return quizSetDao.count();
    }
}
