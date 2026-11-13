select id, quiz_set_id, owner_key, mode, total_questions, time_limit_seconds, correct_count, started_at, submitted_at
  from attempt
 where id = /* id */1
   and owner_key = /* ownerKey */'00000000-0000-0000-0000-000000000000'
   for update
