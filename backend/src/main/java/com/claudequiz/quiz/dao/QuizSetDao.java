package com.claudequiz.quiz.dao;

import com.claudequiz.common.config.ConfigAutowireable;
import com.claudequiz.quiz.domain.QuizSet;
import com.claudequiz.quiz.domain.QuizSetRow;
import com.claudequiz.quiz.domain.QuizSetSectionRow;
import org.seasar.doma.Dao;
import org.seasar.doma.Select;

import java.util.List;
import java.util.Optional;

@Dao
@ConfigAutowireable
public interface QuizSetDao {

    @Select
    List<QuizSetRow> selectAllWithCount();

    @Select
    Optional<QuizSet> selectById(Long id);

    /** Mọi phần của mọi bộ đề trong một truy vấn, theo thứ tự câu đầu tiên của phần. */
    @Select
    List<QuizSetSectionRow> selectAllSections();

    @Select
    long count();
}
