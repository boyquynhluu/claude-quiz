select q.quiz_set_id, q.section,
       count(*) as answered,
       sum(case when aq.correct then 1 else 0 end) as correct_count,
       count(distinct aq.question_id) as covered
  from attempt_question aq
  join attempt a on a.id = aq.attempt_id
  join question q on q.id = aq.question_id
 where a.owner_key = /* ownerKey */'00000000-0000-0000-0000-000000000000'
   and aq.selected_option_id is not null
   and (a.submitted_at is not null or a.mode = 'PRACTICE')
 group by q.quiz_set_id, q.section
