select question_id
  from attempt_question
 where attempt_id = /* attemptId */1
   and (correct is null or correct = false)
 order by position
