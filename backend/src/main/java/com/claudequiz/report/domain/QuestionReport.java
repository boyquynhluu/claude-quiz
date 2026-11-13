package com.claudequiz.report.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;
import org.seasar.doma.GeneratedValue;
import org.seasar.doma.GenerationType;
import org.seasar.doma.Id;
import org.seasar.doma.Table;

import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "question_report")
public class QuestionReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long questionId;
    private String ownerKey;
    private ReportReason reason;
    private String note;
    /** Giờ UTC. */
    private LocalDateTime createdAt;
}
