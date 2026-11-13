package com.claudequiz.stats.controller;

import com.claudequiz.common.dto.ApiResponse;
import com.claudequiz.common.web.ClientId;
import com.claudequiz.stats.dto.StatsDtos.QuizSetStats;
import com.claudequiz.stats.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @GetMapping
    public ApiResponse<List<QuizSetStats>> stats(ClientId client) {
        return ApiResponse.ok(statsService.forOwner(client.value()));
    }
}
