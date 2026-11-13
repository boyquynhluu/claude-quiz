package com.claudequiz.report.dao;

import com.claudequiz.common.config.ConfigAutowireable;
import com.claudequiz.report.domain.QuestionReport;
import org.seasar.doma.Dao;
import org.seasar.doma.Insert;
import org.seasar.doma.Select;

@Dao
@ConfigAutowireable
public interface QuestionReportDao {

    @Select
    long countByQuestionAndOwner(Long questionId, String ownerKey);

    @Insert
    int insert(QuestionReport report);
}
