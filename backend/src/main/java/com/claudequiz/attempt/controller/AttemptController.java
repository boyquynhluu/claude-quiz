package com.claudequiz.attempt.controller;

import com.claudequiz.attempt.dto.AttemptDtos.AnswerRequest;
import com.claudequiz.attempt.dto.AttemptDtos.AttemptDetail;
import com.claudequiz.attempt.dto.AttemptDtos.AttemptSummary;
import com.claudequiz.attempt.dto.AttemptDtos.QuestionView;
import com.claudequiz.attempt.dto.AttemptDtos.StartAttemptRequest;
import com.claudequiz.attempt.service.AttemptService;
import com.claudequiz.common.dto.ApiResponse;
import com.claudequiz.common.web.ClientId;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/attempts")
@RequiredArgsConstructor
public class AttemptController {

    private final AttemptService attemptService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AttemptDetail> start(ClientId client, @Valid @RequestBody StartAttemptRequest req) {
        return ApiResponse.ok(attemptService.start(client.value(), req));
    }

    @GetMapping
    public ApiResponse<List<AttemptSummary>> history(ClientId client,
                                                     @RequestParam(required = false) Long quizSetId) {
        return ApiResponse.ok(attemptService.history(client.value(), quizSetId));
    }

    @GetMapping("/{id}")
    public ApiResponse<AttemptDetail> get(ClientId client, @PathVariable Long id) {
        return ApiResponse.ok(attemptService.get(client.value(), id));
    }

    @PutMapping("/{id}/answers")
    public ApiResponse<QuestionView> answer(ClientId client, @PathVariable Long id,
                                            @Valid @RequestBody AnswerRequest req) {
        return ApiResponse.ok(attemptService.answer(client.value(), id, req));
    }

    @PostMapping("/{id}/submit")
    public ApiResponse<AttemptDetail> submit(ClientId client, @PathVariable Long id) {
        return ApiResponse.ok(attemptService.submit(client.value(), id));
    }
}
