package com.claudequiz.report.controller;

import com.claudequiz.common.dto.ApiResponse;
import com.claudequiz.common.web.ClientId;
import com.claudequiz.report.dto.ReportRequest;
import com.claudequiz.report.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/questions/{questionId}/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> report(ClientId client, @PathVariable Long questionId,
                                    @Valid @RequestBody ReportRequest req) {
        reportService.report(client.value(), questionId, req);
        return ApiResponse.ok();
    }
}
