package com.claudequiz.attempt.service;

import com.claudequiz.attempt.dao.AttemptDao;
import com.claudequiz.attempt.dao.AttemptQuestionDao;
import com.claudequiz.attempt.domain.Attempt;
import com.claudequiz.attempt.domain.AttemptMode;
import com.claudequiz.attempt.domain.AttemptQuestion;
import com.claudequiz.attempt.domain.AttemptRow;
import com.claudequiz.attempt.dto.AttemptDtos.AnswerRequest;
import com.claudequiz.attempt.dto.AttemptDtos.AttemptDetail;
import com.claudequiz.attempt.dto.AttemptDtos.AttemptSummary;
import com.claudequiz.attempt.dto.AttemptDtos.OptionView;
import com.claudequiz.attempt.dto.AttemptDtos.QuestionView;
import com.claudequiz.attempt.dto.AttemptDtos.StartAttemptRequest;
import com.claudequiz.common.exception.ApiException;
import com.claudequiz.quiz.dao.AnswerOptionDao;
import com.claudequiz.quiz.dao.QuestionDao;
import com.claudequiz.quiz.domain.AnswerOption;
import com.claudequiz.quiz.domain.Question;
import com.claudequiz.quiz.domain.QuizSet;
import com.claudequiz.quiz.service.QuizSetService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttemptService {

    private static final int HISTORY_LIMIT = 50;

    private final AttemptDao attemptDao;
    private final AttemptQuestionDao attemptQuestionDao;
    private final QuestionDao questionDao;
    private final AnswerOptionDao answerOptionDao;
    private final QuizSetService quizSetService;
    private final Clock clock;
    private final Random random = new SecureRandom();

    @Transactional
    public AttemptDetail start(StartAttemptRequest req) {
        QuizSet set = quizSetService.get(req.quizSetId());

        List<Long> questionIds = new ArrayList<>(pickQuestionIds(req));
        if (questionIds.isEmpty()) {
            throw ApiException.badRequest(req.retryOfAttemptId() != null
                    ? "Lượt làm bài này không có câu sai nào để làm lại"
                    : "Không có câu hỏi phù hợp");
        }
        if (Boolean.TRUE.equals(req.shuffleQuestions())) {
            Collections.shuffle(questionIds, random);
        }
        if (req.questionCount() != null && req.questionCount() < questionIds.size()) {
            questionIds = new ArrayList<>(questionIds.subList(0, req.questionCount()));
        }

        Attempt attempt = new Attempt();
        attempt.setQuizSetId(set.getId());
        attempt.setMode(req.mode());
        attempt.setTotalQuestions(questionIds.size());
        attempt.setStartedAt(LocalDateTime.now(clock));
        attemptDao.insert(attempt);

        Map<Long, List<AnswerOption>> optionsByQuestion = optionsByQuestion(questionIds);
        List<AttemptQuestion> rows = new ArrayList<>(questionIds.size());
        for (int i = 0; i < questionIds.size(); i++) {
            List<Long> optionIds = new ArrayList<>(optionsByQuestion.get(questionIds.get(i)).stream()
                    .map(AnswerOption::getId).toList());
            if (Boolean.TRUE.equals(req.shuffleOptions())) {
                Collections.shuffle(optionIds, random);
            }
            AttemptQuestion row = new AttemptQuestion();
            row.setAttemptId(attempt.getId());
            row.setQuestionId(questionIds.get(i));
            row.setPosition(i + 1);
            row.setOptionOrder(optionIds.stream().map(String::valueOf).collect(Collectors.joining(",")));
            rows.add(row);
        }
        attemptQuestionDao.insert(rows);
        return buildDetail(attempt, set);
    }

    private List<Long> pickQuestionIds(StartAttemptRequest req) {
        if (req.retryOfAttemptId() == null) {
            String section = StringUtils.hasText(req.section()) ? req.section() : null;
            return questionDao.selectIdsBySet(req.quizSetId(), section);
        }
        Attempt source = findAttempt(req.retryOfAttemptId());
        if (!source.getQuizSetId().equals(req.quizSetId())) {
            throw ApiException.badRequest("Lượt làm bài gốc không thuộc đề này");
        }
        if (!source.isSubmitted()) {
            throw ApiException.badRequest("Cần nộp bài trước khi làm lại các câu sai");
        }
        return attemptQuestionDao.selectNotCorrectQuestionIds(source.getId());
    }

    @Transactional(readOnly = true)
    public AttemptDetail get(Long id) {
        Attempt attempt = findAttempt(id);
        return buildDetail(attempt, quizSetService.get(attempt.getQuizSetId()));
    }

    @Transactional(readOnly = true)
    public List<AttemptSummary> history(Long quizSetId) {
        return attemptDao.selectRecent(quizSetId, HISTORY_LIMIT).stream().map(this::toSummary).toList();
    }

    /** Lưu đáp án của một câu. Chế độ luyện tập trả về luôn kết quả và giải thích. */
    @Transactional
    public QuestionView answer(Long attemptId, AnswerRequest req) {
        Attempt attempt = attemptDao.selectByIdForUpdate(attemptId)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy lượt làm bài"));
        if (attempt.isSubmitted()) {
            throw ApiException.conflict("Bài đã nộp, không thể sửa đáp án");
        }
        AttemptQuestion row = attemptQuestionDao.selectByAttemptAndQuestion(attemptId, req.questionId())
                .orElseThrow(() -> ApiException.badRequest("Câu hỏi không thuộc lượt làm bài này"));
        if (attempt.getMode() == AttemptMode.PRACTICE && row.getSelectedOptionId() != null) {
            throw ApiException.conflict("Ở chế độ luyện tập, mỗi câu chỉ được trả lời một lần");
        }
        List<AnswerOption> options = answerOptionDao.selectByQuestionIds(List.of(req.questionId()));
        AnswerOption chosen = options.stream().filter(o -> o.getId().equals(req.optionId())).findFirst()
                .orElseThrow(() -> ApiException.badRequest("Đáp án không thuộc câu hỏi này"));

        row.setSelectedOptionId(chosen.getId());
        row.setCorrect(Boolean.TRUE.equals(chosen.getCorrect()));
        attemptQuestionDao.update(row);

        Question question = questionDao.selectByIds(List.of(req.questionId())).getFirst();
        return toView(row, question, options, attempt.getMode() == AttemptMode.PRACTICE);
    }

    @Transactional
    public AttemptDetail submit(Long attemptId) {
        Attempt attempt = attemptDao.selectByIdForUpdate(attemptId)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy lượt làm bài"));
        if (attempt.isSubmitted()) {
            throw ApiException.conflict("Bài này đã được nộp");
        }
        attempt.setCorrectCount(attemptQuestionDao.countCorrect(attemptId));
        attempt.setSubmittedAt(LocalDateTime.now(clock));
        attemptDao.update(attempt);
        return buildDetail(attempt, quizSetService.get(attempt.getQuizSetId()));
    }

    private Attempt findAttempt(Long id) {
        return attemptDao.selectById(id).orElseThrow(() -> ApiException.notFound("Không tìm thấy lượt làm bài"));
    }

    private Map<Long, List<AnswerOption>> optionsByQuestion(List<Long> questionIds) {
        return answerOptionDao.selectByQuestionIds(questionIds).stream()
                .collect(Collectors.groupingBy(AnswerOption::getQuestionId));
    }

    private AttemptDetail buildDetail(Attempt attempt, QuizSet set) {
        List<AttemptQuestion> rows = attemptQuestionDao.selectByAttempt(attempt.getId());
        List<Long> questionIds = rows.stream().map(AttemptQuestion::getQuestionId).toList();
        Map<Long, Question> questions = questionDao.selectByIds(questionIds).stream()
                .collect(Collectors.toMap(Question::getId, Function.identity()));
        Map<Long, List<AnswerOption>> options = optionsByQuestion(questionIds);

        List<QuestionView> views = rows.stream().map(r -> {
            boolean revealed = attempt.isSubmitted()
                    || (attempt.getMode() == AttemptMode.PRACTICE && r.getSelectedOptionId() != null);
            return toView(r, questions.get(r.getQuestionId()), options.get(r.getQuestionId()), revealed);
        }).toList();

        int answered = (int) rows.stream().filter(r -> r.getSelectedOptionId() != null).count();
        AttemptSummary summary = new AttemptSummary(attempt.getId(), set.getId(), set.getTitle(), attempt.getMode(),
                attempt.getTotalQuestions(), answered, attempt.getCorrectCount(), toInstant(attempt.getStartedAt()),
                toInstant(attempt.getSubmittedAt()));
        return new AttemptDetail(summary, views);
    }

    /** Nhãn A, B, C... đánh theo thứ tự hiển thị, nên vẫn liền mạch khi đã xáo phương án. */
    private QuestionView toView(AttemptQuestion row, Question q, List<AnswerOption> options, boolean revealed) {
        Map<Long, AnswerOption> byId = options.stream()
                .collect(Collectors.toMap(AnswerOption::getId, Function.identity()));
        List<Long> order = row.optionIds();
        List<OptionView> optionViews = new ArrayList<>(order.size());
        for (int i = 0; i < order.size(); i++) {
            AnswerOption o = byId.get(order.get(i));
            String label = String.valueOf((char) ('A' + i));
            optionViews.add(revealed
                    ? new OptionView(o.getId(), label, o.getContent(), o.getCorrect(), o.getExplanation())
                    : new OptionView(o.getId(), label, o.getContent(), null, null));
        }
        return new QuestionView(row.getPosition(), q.getId(), q.getQuestionNo(), q.getSection(), q.getContent(),
                optionViews, row.getSelectedOptionId(), revealed, revealed ? Boolean.TRUE.equals(row.getCorrect()) : null,
                revealed ? q.getExplanation() : null);
    }

    private AttemptSummary toSummary(AttemptRow r) {
        return new AttemptSummary(r.getId(), r.getQuizSetId(), r.getQuizSetTitle(), r.getMode(),
                r.getTotalQuestions(), r.getAnsweredCount(), r.getCorrectCount(), toInstant(r.getStartedAt()),
                toInstant(r.getSubmittedAt()));
    }

    /** Cột DATETIME lưu giờ UTC (xem TimeConfig). */
    private static Instant toInstant(LocalDateTime utc) {
        return utc == null ? null : utc.toInstant(ZoneOffset.UTC);
    }
}
