package com.claudequiz.quiz.dao;

import com.claudequiz.common.config.ConfigAutowireable;
import com.claudequiz.quiz.domain.AnswerOption;
import org.seasar.doma.Dao;
import org.seasar.doma.Select;

import java.util.List;

@Dao
@ConfigAutowireable
public interface AnswerOptionDao {

    @Select
    List<AnswerOption> selectByQuestionIds(List<Long> questionIds);
}
