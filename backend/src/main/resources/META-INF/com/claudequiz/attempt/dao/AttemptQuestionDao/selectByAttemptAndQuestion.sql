select id, attempt_id, question_id, position, option_order, selected_option_id, correct
  from attempt_question
 where attempt_id = /* attemptId */1
   and question_id = /* questionId */1
