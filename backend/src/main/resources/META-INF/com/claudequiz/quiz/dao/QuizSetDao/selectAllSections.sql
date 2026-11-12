select quiz_set_id, section
  from question
 where section is not null
 group by quiz_set_id, section
 order by quiz_set_id, min(question_no)
