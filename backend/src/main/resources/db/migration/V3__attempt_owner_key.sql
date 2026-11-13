-- Định danh ẩn danh theo trình duyệt (header X-Client-Id). Mỗi người chỉ thấy lượt làm bài của mình.
-- Lượt làm bài tạo trước migration này có owner_key = NULL nên không còn hiển thị với ai.
ALTER TABLE attempt
    ADD COLUMN owner_key CHAR(36) NULL AFTER quiz_set_id,
    ADD INDEX idx_attempt_owner_started (owner_key, started_at);
