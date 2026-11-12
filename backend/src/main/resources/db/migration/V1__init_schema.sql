CREATE TABLE quiz_set (
    id          BIGINT        NOT NULL,
    code        VARCHAR(64)   NOT NULL,
    title       VARCHAR(255)  NOT NULL,
    description VARCHAR(1000) NULL,
    source_file VARCHAR(255)  NULL,
    created_at  DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_quiz_set_code UNIQUE (code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE question (
    id          BIGINT       NOT NULL,
    quiz_set_id BIGINT       NOT NULL,
    question_no INT          NOT NULL,
    section     VARCHAR(255) NULL,
    content     TEXT         NOT NULL,
    explanation TEXT         NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_question_set_no UNIQUE (quiz_set_id, question_no),
    CONSTRAINT fk_question_set FOREIGN KEY (quiz_set_id) REFERENCES quiz_set (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE answer_option (
    id          BIGINT   NOT NULL,
    question_id BIGINT   NOT NULL,
    label       CHAR(1)  NOT NULL,
    sort_order  INT      NOT NULL,
    content     TEXT     NOT NULL,
    correct     BOOLEAN  NOT NULL,
    explanation TEXT     NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_option_question FOREIGN KEY (question_id) REFERENCES question (id),
    INDEX idx_option_question (question_id, sort_order)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE attempt (
    id              BIGINT      NOT NULL AUTO_INCREMENT,
    quiz_set_id     BIGINT      NOT NULL,
    mode            VARCHAR(16) NOT NULL,
    total_questions INT         NOT NULL,
    correct_count   INT         NULL,
    started_at      DATETIME(6) NOT NULL,
    submitted_at    DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_attempt_set FOREIGN KEY (quiz_set_id) REFERENCES quiz_set (id),
    INDEX idx_attempt_started (started_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Mỗi câu trong một lượt làm bài, giữ nguyên thứ tự câu và thứ tự phương án đã hiển thị
CREATE TABLE attempt_question (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    attempt_id         BIGINT       NOT NULL,
    question_id        BIGINT       NOT NULL,
    position           INT          NOT NULL,
    option_order       VARCHAR(255) NOT NULL,
    selected_option_id BIGINT       NULL,
    correct            BOOLEAN      NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_attempt_position UNIQUE (attempt_id, position),
    CONSTRAINT uk_attempt_question UNIQUE (attempt_id, question_id),
    CONSTRAINT fk_aq_attempt FOREIGN KEY (attempt_id) REFERENCES attempt (id) ON DELETE CASCADE,
    CONSTRAINT fk_aq_question FOREIGN KEY (question_id) REFERENCES question (id),
    CONSTRAINT fk_aq_option FOREIGN KEY (selected_option_id) REFERENCES answer_option (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
