package com.claudequiz.quiz.dao;

import com.claudequiz.common.config.ConfigAutowireable;
import com.claudequiz.quiz.domain.Question;
import org.seasar.doma.Dao;
import org.seasar.doma.Select;

import java.util.List;

@Dao
@ConfigAutowireable
public interface QuestionDao {

    /** section = null nghĩa là lấy mọi phần của đề. */
    @Select
    List<Long> selectIdsBySet(Long quizSetId, String section);

    @Select
    List<Question> selectByIds(List<Long> ids);
}
