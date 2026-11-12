package com.claudequiz.quiz.dto;

import java.util.List;

public record QuizSetSummary(Long id, String code, String title, String description, long questionCount,
                             boolean hasExplanations, List<String> sections) {
}
