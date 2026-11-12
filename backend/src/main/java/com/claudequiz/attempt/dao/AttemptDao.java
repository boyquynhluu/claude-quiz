package com.claudequiz.attempt.dao;

import com.claudequiz.attempt.domain.Attempt;
import com.claudequiz.attempt.domain.AttemptRow;
import com.claudequiz.common.config.ConfigAutowireable;
import org.seasar.doma.Dao;
import org.seasar.doma.Insert;
import org.seasar.doma.Select;
import org.seasar.doma.Update;

import java.util.List;
import java.util.Optional;

@Dao
@ConfigAutowireable
public interface AttemptDao {

    @Select
    Optional<Attempt> selectById(Long id);

    /** Khoá dòng attempt để các lệnh trả lời / nộp bài song song không ghi đè nhau. */
    @Select
    Optional<Attempt> selectByIdForUpdate(Long id);

    @Select
    List<AttemptRow> selectRecent(Long quizSetId, int limit);

    @Insert
    int insert(Attempt attempt);

    @Update
    int update(Attempt attempt);
}
