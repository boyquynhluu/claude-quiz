select id, quiz_set_id, question_no, section, content, explanation
  from question
 where id in /* ids */(1, 2)
