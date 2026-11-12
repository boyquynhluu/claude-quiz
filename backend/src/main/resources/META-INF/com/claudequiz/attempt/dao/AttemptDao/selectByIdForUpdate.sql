select id, quiz_set_id, mode, total_questions, correct_count, started_at, submitted_at
  from attempt
 where id = /* id */1
   for update
