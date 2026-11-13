package com.claudequiz.attempt.dao;

import com.claudequiz.attempt.domain.AttemptQuestion;
import com.claudequiz.common.config.ConfigAutowireable;
import org.seasar.doma.BatchInsert;
import org.seasar.doma.Dao;
import org.seasar.doma.Select;
import org.seasar.doma.Update;

import java.util.List;
import java.util.Optional;

@Dao
@ConfigAutowireable
public interface AttemptQuestionDao {

    @Select
    List<AttemptQuestion> selectByAttempt(Long attemptId);

    @Select
    Optional<AttemptQuestion> selectByAttemptAndQuestion(Long attemptId, Long questionId);

    /** Câu chưa trả lời hoặc trả lời sai, theo thứ tự trong lượt làm bài. */
    @Select
    List<Long> selectNotCorrectQuestionIds(Long attemptId);

    @Select
    int countCorrect(Long attemptId);

    /**
     * Câu "hay sai" của một người trong một bộ đề: lần trả lời gần nhất bị sai.
     * Chỉ tính đáp án đã được chấm công khai (luyện tập, hoặc bài thi đã nộp) để không lộ kết quả bài thi đang làm.
     */
    @Select
    List<Long> selectWeakQuestionIds(String ownerKey, Long quizSetId, String section);

    @BatchInsert
    int[] insert(List<AttemptQuestion> rows);

    @Update
    int update(AttemptQuestion row);
}
