select x.question_id
  from (
        select aq.question_id, aq.correct,
               row_number() over (partition by aq.question_id order by aq.id desc) as rn
          from attempt_question aq
          join attempt a on a.id = aq.attempt_id
          join question q on q.id = aq.question_id
         where a.owner_key = /* ownerKey */'00000000-0000-0000-0000-000000000000'
           and q.quiz_set_id = /* quizSetId */1
           and aq.selected_option_id is not null
           and (a.submitted_at is not null or a.mode = 'PRACTICE')
        /*%if section != null */
           and q.section = /* section */'Part 1'
        /*%end*/
       ) x
 where x.rn = 1
   and x.correct = false
 order by x.question_id
