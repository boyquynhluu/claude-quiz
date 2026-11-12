select s.id, s.code, s.title, s.description,
       count(q.id) as question_count,
       sum(case when q.explanation is not null or exists (select 1 from answer_option o where o.question_id = q.id and o.explanation is not null) then 1 else 0 end) as explained_count
  from quiz_set s
  left join question q on q.quiz_set_id = s.id
 group by s.id, s.code, s.title, s.description
 order by s.id
