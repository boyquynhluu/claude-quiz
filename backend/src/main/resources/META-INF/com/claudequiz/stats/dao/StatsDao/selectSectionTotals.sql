select quiz_set_id, section, count(*) as total
  from question
 group by quiz_set_id, section
 order by quiz_set_id, min(question_no)
