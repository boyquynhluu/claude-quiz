package com.claudequiz.quiz.controller;

import com.claudequiz.common.dto.ApiResponse;
import com.claudequiz.quiz.dto.QuizSetSummary;
import com.claudequiz.quiz.service.QuizSetService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/quiz-sets")
@RequiredArgsConstructor
public class QuizSetController {

    private final QuizSetService quizSetService;

    @GetMapping
    public ApiResponse<List<QuizSetSummary>> list() {
        return ApiResponse.ok(quizSetService.list());
    }
}
