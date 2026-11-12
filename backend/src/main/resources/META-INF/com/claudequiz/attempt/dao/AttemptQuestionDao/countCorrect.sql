select count(*)
  from attempt_question
 where attempt_id = /* attemptId */1
   and correct = true
