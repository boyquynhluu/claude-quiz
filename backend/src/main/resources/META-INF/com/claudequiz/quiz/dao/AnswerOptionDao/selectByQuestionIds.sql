select id, question_id, label, sort_order, content, correct, explanation
  from answer_option
 where question_id in /* questionIds */(1, 2)
 order by question_id, sort_order
