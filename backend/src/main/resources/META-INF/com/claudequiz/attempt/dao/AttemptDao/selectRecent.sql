select a.id, a.quiz_set_id, s.title as quiz_set_title, a.mode, a.total_questions, a.time_limit_seconds,
       (select count(*) from attempt_question aq
         where aq.attempt_id = a.id and aq.selected_option_id is not null) as answered_count,
       a.correct_count, a.started_at, a.submitted_at
  from attempt a
  join quiz_set s on s.id = a.quiz_set_id
 where a.owner_key = /* ownerKey */'00000000-0000-0000-0000-000000000000'
/*%if quizSetId != null */
   and a.quiz_set_id = /* quizSetId */1
/*%end*/
 order by a.started_at desc, a.id desc
 limit /* limit */50
