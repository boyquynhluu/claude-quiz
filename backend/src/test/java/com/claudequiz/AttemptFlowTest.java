package com.claudequiz;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Chạy trên MySQL thật (Testcontainers) với đầy đủ migration, kể cả dữ liệu seed từ docs/. */
@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
@ActiveProfiles("test")
class AttemptFlowTest {

    @Container
    @ServiceConnection
    static MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper objectMapper;

    @Test
    void healthAndQuizSetsReflectSeedData() throws Exception {
        mvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("UP"))
                .andExpect(jsonPath("$.data.quizSets").value(2));

        mvc.perform(get("/api/quiz-sets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)))
                .andExpect(jsonPath("$.data[0].questionCount").value(222))
                .andExpect(jsonPath("$.data[0].hasExplanations").value(true))
                .andExpect(jsonPath("$.data[1].questionCount").value(175))
                .andExpect(jsonPath("$.data[1].hasExplanations").value(false))
                .andExpect(jsonPath("$.data[0].sections", hasSize(5)))
                .andExpect(jsonPath("$.data[0].sections[0]").value("Part 1 — Practice"))
                .andExpect(jsonPath("$.data[0].sections[4]").value("Scenario: Customer Support Agent"))
                .andExpect(jsonPath("$.data[1].sections", hasSize(0)));
    }

    /** Regression: thời gian phải là Instant UTC có hậu tố Z, nếu không trình duyệt hiển thị lệch múi giờ. */
    @Test
    void timestampsAreUtcInstants() throws Exception {
        Instant before = Instant.now().minusSeconds(5);
        JsonNode attempt = postJson("/api/attempts", "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":1}", 201);
        String startedAt = attempt.at("/summary/startedAt").asText();
        assertThat(startedAt).endsWith("Z");
        assertThat(Instant.parse(startedAt)).isBetween(before, Instant.now().plusSeconds(5));

        JsonNode submitted = postJson("/api/attempts/" + attempt.at("/summary/id").asLong() + "/submit", "", 200);
        assertThat(Instant.parse(submitted.at("/summary/submittedAt").asText()))
                .isAfterOrEqualTo(Instant.parse(startedAt));
    }

    @Test
    void examModeHidesAnswersUntilSubmitThenAllowsRetryOfWrongOnes() throws Exception {
        JsonNode attempt = postJson("/api/attempts",
                "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":5,\"shuffleQuestions\":true,\"shuffleOptions\":true}",
                201);
        long attemptId = attempt.at("/summary/id").asLong();
        JsonNode questions = attempt.get("questions");
        assertThat(questions).hasSize(5);
        assertThat(questions.get(0).at("/options/0/correct").isMissingNode()).isTrue();

        // Trả lời câu 1 bằng phương án đầu tiên; đề thi không lộ đáp án trước khi nộp
        long q1 = questions.get(0).get("questionId").asLong();
        long opt = questions.get(0).at("/options/0/id").asLong();
        mvc.perform(put("/api/attempts/{id}/answers", attemptId).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"questionId\":" + q1 + ",\"optionId\":" + opt + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.revealed").value(false))
                .andExpect(jsonPath("$.data.correct").doesNotExist());

        JsonNode result = postJson("/api/attempts/" + attemptId + "/submit", "", 200);
        int correct = result.at("/summary/correctCount").asInt();
        assertThat(result.at("/questions/0/revealed").asBoolean()).isTrue();
        assertThat(result.at("/questions/0/options/0/correct").isBoolean()).isTrue();

        // Nộp lại bị từ chối
        mvc.perform(post("/api/attempts/{id}/submit", attemptId)).andExpect(status().isConflict());

        // Làm lại câu sai: 4 câu bỏ trống + câu 1 nếu sai
        JsonNode retry = postJson("/api/attempts",
                "{\"quizSetId\":2,\"mode\":\"PRACTICE\",\"retryOfAttemptId\":" + attemptId + "}", 201);
        assertThat(retry.get("questions")).hasSize(5 - correct);
    }

    @Test
    void practiceModeRevealsImmediatelyAndLocksAnswer() throws Exception {
        JsonNode attempt = postJson("/api/attempts",
                "{\"quizSetId\":1,\"mode\":\"PRACTICE\",\"questionCount\":3,\"section\":\"Part 1 — Practice\"}", 201);
        long attemptId = attempt.at("/summary/id").asLong();
        JsonNode q = attempt.at("/questions/0");
        assertThat(q.get("questionNo").asInt()).isEqualTo(1);
        String body = "{\"questionId\":" + q.get("questionId").asLong() + ",\"optionId\":"
                + q.at("/options/2/id").asLong() + "}";

        mvc.perform(put("/api/attempts/{id}/answers", attemptId).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.revealed").value(true))
                .andExpect(jsonPath("$.data.correct").value(true)) // Q1 của file .md có đáp án đúng là C
                .andExpect(jsonPath("$.data.options[0].explanation", notNullValue()));

        mvc.perform(put("/api/attempts/{id}/answers", attemptId).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void validationAndNotFoundErrors() throws Exception {
        mvc.perform(post("/api/attempts").contentType(MediaType.APPLICATION_JSON).content("{\"questionCount\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.quizSetId", notNullValue()))
                .andExpect(jsonPath("$.fieldErrors.questionCount", notNullValue()));
        mvc.perform(get("/api/attempts/999999")).andExpect(status().isNotFound());
        mvc.perform(get("/api/attempts/abc")).andExpect(status().isBadRequest());
        mvc.perform(put("/api/attempts/1/answers").contentType(MediaType.TEXT_PLAIN).content("x"))
                .andExpect(status().isUnsupportedMediaType());
    }

    private JsonNode postJson(String url, String body, int expectedStatus) throws Exception {
        String json = mvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().is(expectedStatus))
                .andReturn().getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        return objectMapper.readTree(json).get("data");
    }
}
