select id
  from question
 where quiz_set_id = /* quizSetId */1
/*%if section != null */
   and section = /* section */'Part 1'
/*%end*/
 order by question_no
