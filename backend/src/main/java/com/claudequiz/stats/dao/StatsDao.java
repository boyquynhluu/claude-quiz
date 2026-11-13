package com.claudequiz.stats.dao;

import com.claudequiz.common.config.ConfigAutowireable;
import com.claudequiz.stats.domain.SectionStatRow;
import com.claudequiz.stats.domain.SectionTotalRow;
import com.claudequiz.stats.domain.WeakCountRow;
import org.seasar.doma.Dao;
import org.seasar.doma.Select;

import java.util.List;

@Dao
@ConfigAutowireable
public interface StatsDao {

    @Select
    List<SectionTotalRow> selectSectionTotals();

    /** Chỉ tính đáp án đã được chấm công khai (luyện tập, hoặc bài thi đã nộp). */
    @Select
    List<SectionStatRow> selectSectionStats(String ownerKey);

    /** Số câu có lần trả lời gần nhất (đã được chấm công khai) bị sai, theo bộ đề. */
    @Select
    List<WeakCountRow> selectWeakCounts(String ownerKey);
}
