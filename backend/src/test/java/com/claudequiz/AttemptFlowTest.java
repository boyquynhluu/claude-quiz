package com.claudequiz;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import tools.jackson.databind.JsonNode;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Luồng làm bài cơ bản và tách dữ liệu theo định danh. */
class AttemptFlowTest extends IntegrationTestBase {

    @Test
    void healthAndQuizSetsReflectSeedData() throws Exception {
        // Hai API này công khai, không cần định danh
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
        JsonNode attempt = postJson(me, "/api/attempts", "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":1}", 201);
        String startedAt = attempt.at("/summary/startedAt").asText();
        assertThat(startedAt).endsWith("Z");
        assertThat(Instant.parse(startedAt)).isBetween(before, Instant.now().plusSeconds(5));

        JsonNode submitted = postJson(me, "/api/attempts/" + attempt.at("/summary/id").asLong() + "/submit", "", 200);
        assertThat(Instant.parse(submitted.at("/summary/submittedAt").asText()))
                .isAfterOrEqualTo(Instant.parse(startedAt));
    }

    @Test
    void examModeHidesAnswersUntilSubmitThenAllowsRetryOfWrongOnes() throws Exception {
        JsonNode attempt = postJson(me, "/api/attempts",
                "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":5,\"shuffleQuestions\":true,\"shuffleOptions\":true}",
                201);
        long attemptId = attempt.at("/summary/id").asLong();
        JsonNode questions = attempt.get("questions");
        assertThat(questions).hasSize(5);
        assertThat(questions.get(0).at("/options/0/correct").isMissingNode()).isTrue();

        // Trả lời câu 1 bằng phương án đầu tiên; đề thi không lộ đáp án trước khi nộp
        mvc.perform(as(me, put("/api/attempts/{id}/answers", attemptId)).contentType(MediaType.APPLICATION_JSON)
                        .content(answerBody(questions.get(0), 0)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.revealed").value(false))
                .andExpect(jsonPath("$.data.correct").doesNotExist());

        JsonNode result = postJson(me, "/api/attempts/" + attemptId + "/submit", "", 200);
        int correct = result.at("/summary/correctCount").asInt();
        assertThat(result.at("/questions/0/revealed").asBoolean()).isTrue();
        assertThat(result.at("/questions/0/options/0/correct").isBoolean()).isTrue();

        // Nộp lại bị từ chối
        mvc.perform(as(me, post("/api/attempts/{id}/submit", attemptId))).andExpect(status().isConflict());

        // Làm lại câu sai: 4 câu bỏ trống + câu 1 nếu sai
        JsonNode retry = postJson(me, "/api/attempts",
                "{\"quizSetId\":2,\"mode\":\"PRACTICE\",\"retryOfAttemptId\":" + attemptId + "}", 201);
        assertThat(retry.get("questions")).hasSize(5 - correct);
    }

    @Test
    void practiceModeRevealsImmediatelyAndLocksAnswer() throws Exception {
        JsonNode attempt = postJson(me, "/api/attempts",
                "{\"quizSetId\":1,\"mode\":\"PRACTICE\",\"questionCount\":3,\"section\":\"Part 1 — Practice\"}", 201);
        long attemptId = attempt.at("/summary/id").asLong();
        JsonNode q = attempt.at("/questions/0");
        assertThat(q.get("questionNo").asInt()).isEqualTo(1);
        String body = answerBody(q, 2);

        mvc.perform(as(me, put("/api/attempts/{id}/answers", attemptId)).contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.revealed").value(true))
                .andExpect(jsonPath("$.data.correct").value(true)) // Q1 của file .md có đáp án đúng là C
                .andExpect(jsonPath("$.data.options[0].explanation", notNullValue()));

        mvc.perform(as(me, put("/api/attempts/{id}/answers", attemptId)).contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict());
    }

    /** Người B không xem, không trả lời, không nộp, không làm lại được bài của người A, và không thấy trong lịch sử. */
    @Test
    void attemptsAreIsolatedPerClientId() throws Exception {
        String alice = UUID.randomUUID().toString();
        String bob = UUID.randomUUID().toString();

        JsonNode attempt = postJson(alice, "/api/attempts", "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":2}", 201);
        long id = attempt.at("/summary/id").asLong();
        String answer = answerBody(attempt.at("/questions/0"), 0);

        mvc.perform(as(bob, get("/api/attempts/{id}", id))).andExpect(status().isNotFound());
        mvc.perform(as(bob, put("/api/attempts/{id}/answers", id)).contentType(MediaType.APPLICATION_JSON)
                .content(answer)).andExpect(status().isNotFound());
        mvc.perform(as(bob, post("/api/attempts/{id}/submit", id))).andExpect(status().isNotFound());

        mvc.perform(as(bob, get("/api/attempts"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));
        mvc.perform(as(alice, get("/api/attempts"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].id").value(id));

        // A vẫn thao tác bình thường; bài của A không bị B nộp hộ
        mvc.perform(as(alice, put("/api/attempts/{id}/answers", id)).contentType(MediaType.APPLICATION_JSON)
                .content(answer)).andExpect(status().isOk());
        postJson(alice, "/api/attempts/" + id + "/submit", "", 200);

        // B không dùng được bài đã nộp của A làm nguồn "làm lại câu sai"
        postJson(bob, "/api/attempts", "{\"quizSetId\":2,\"mode\":\"PRACTICE\",\"retryOfAttemptId\":" + id + "}", 404);

        // Định danh không phân biệt hoa thường
        mvc.perform(as(alice.toUpperCase(), get("/api/attempts/{id}", id))).andExpect(status().isOk());
    }

    @Test
    void clientIdIsRequiredAndValidated() throws Exception {
        String body = "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":1}";
        mvc.perform(post("/api/attempts").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/attempts").header(CLIENT_HEADER, "not-a-uuid")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/attempts")).andExpect(status().isBadRequest());
    }

    @Test
    void validationAndNotFoundErrors() throws Exception {
        mvc.perform(as(me, post("/api/attempts")).contentType(MediaType.APPLICATION_JSON).content("{\"questionCount\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.quizSetId", notNullValue()))
                .andExpect(jsonPath("$.fieldErrors.questionCount", notNullValue()));
        mvc.perform(as(me, get("/api/attempts/999999"))).andExpect(status().isNotFound());
        mvc.perform(as(me, get("/api/attempts/abc"))).andExpect(status().isBadRequest());
        mvc.perform(as(me, put("/api/attempts/1/answers")).contentType(MediaType.TEXT_PLAIN).content("x"))
                .andExpect(status().isUnsupportedMediaType());
    }

}
