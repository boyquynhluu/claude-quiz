package com.claudequiz.common;

import com.claudequiz.common.dto.ApiResponse;
import com.claudequiz.quiz.service.QuizSetService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
public class HealthController {

    private final QuizSetService quizSetService;

    public record HealthStatus(String status, long quizSets, Instant time) {
    }

    @GetMapping
    public ApiResponse<HealthStatus> health() {
        return ApiResponse.ok(new HealthStatus("UP", quizSetService.count(), Instant.now()));
    }
}
