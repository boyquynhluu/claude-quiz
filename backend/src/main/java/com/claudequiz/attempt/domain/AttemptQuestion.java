package com.claudequiz.attempt.domain;

import lombok.Getter;
import lombok.Setter;
import org.seasar.doma.Entity;
import org.seasar.doma.GeneratedValue;
import org.seasar.doma.GenerationType;
import org.seasar.doma.Id;
import org.seasar.doma.Table;

import java.util.Arrays;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "attempt_question")
public class AttemptQuestion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long attemptId;
    private Long questionId;
    private Integer position;
    /** Id các phương án theo thứ tự đã hiển thị, ngăn cách bằng dấu phẩy. */
    private String optionOrder;
    private Long selectedOptionId;
    private Boolean correct;

    public List<Long> optionIds() {
        return Arrays.stream(optionOrder.split(",")).map(Long::valueOf).toList();
    }
}
