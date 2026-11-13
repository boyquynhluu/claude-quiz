-- Thi thử có giới hạn thời gian: hạn nộp = started_at + time_limit_seconds. NULL = không giới hạn.
ALTER TABLE attempt
    ADD COLUMN time_limit_seconds INT NULL AFTER total_questions;

-- Người làm bài báo câu hỏi có vấn đề (đáp án sai, đề không rõ...). Mỗi người báo một câu một lần.
CREATE TABLE question_report (
    id          BIGINT        NOT NULL AUTO_INCREMENT,
    question_id BIGINT        NOT NULL,
    owner_key   CHAR(36)      NOT NULL,
    reason      VARCHAR(32)   NOT NULL,
    note        VARCHAR(1000) NULL,
    created_at  DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_report_question_owner UNIQUE (question_id, owner_key),
    CONSTRAINT fk_report_question FOREIGN KEY (question_id) REFERENCES question (id),
    INDEX idx_report_created (created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
