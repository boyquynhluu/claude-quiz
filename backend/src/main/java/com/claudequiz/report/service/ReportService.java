package com.claudequiz.report.service;

import com.claudequiz.common.exception.ApiException;
import com.claudequiz.quiz.dao.QuestionDao;
import com.claudequiz.report.dao.QuestionReportDao;
import com.claudequiz.report.domain.QuestionReport;
import com.claudequiz.report.dto.ReportRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;

/** Ghi nhận báo lỗi câu hỏi. Người bảo trì đọc trực tiếp bảng question_report (xem CLAUDE.md). */
@Service
@RequiredArgsConstructor
public class ReportService {

    private final QuestionReportDao questionReportDao;
    private final QuestionDao questionDao;
    private final Clock clock;

    @Transactional
    public void report(String ownerKey, Long questionId, ReportRequest req) {
        if (questionDao.selectByIds(List.of(questionId)).isEmpty()) {
            throw ApiException.notFound("Không tìm thấy câu hỏi");
        }
        if (questionReportDao.countByQuestionAndOwner(questionId, ownerKey) > 0) {
            throw ApiException.conflict("Bạn đã báo lỗi câu này rồi");
        }
        QuestionReport report = new QuestionReport();
        report.setQuestionId(questionId);
        report.setOwnerKey(ownerKey);
        report.setReason(req.reason());
        report.setNote(StringUtils.hasText(req.note()) ? req.note().strip() : null);
        report.setCreatedAt(LocalDateTime.now(clock));
        // Hai request trùng chạy song song: UNIQUE (question_id, owner_key) chặn, handler chung trả 409
        questionReportDao.insert(report);
    }
}
