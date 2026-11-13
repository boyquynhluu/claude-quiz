package com.claudequiz;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Ôn câu hay sai, thống kê theo phần, thi thử có giới hạn giờ, báo lỗi câu hỏi. */
class StudyFeaturesTest extends IntegrationTestBase {

    private static final String PART1 = "Part 1 — Practice";
    /** Q1, Q2, Q3 của bộ .md đều có đáp án đúng là C (vị trí 2 khi không xáo phương án). */
    private static final int CORRECT = 2;
    private static final int WRONG = 0;

    @Test
    void weakQuestionsAndStatsFollowLatestRevealedAnswer() throws Exception {
        // Luyện tập Q1–Q3 (không xáo): đúng Q1, sai Q2 và Q3
        JsonNode practice = postJson(me, "/api/attempts",
                "{\"quizSetId\":1,\"mode\":\"PRACTICE\",\"questionCount\":3,\"section\":\"" + PART1 + "\"}", 201);
        long practiceId = practice.at("/summary/id").asLong();
        answer(me, practiceId, practice.at("/questions/0"), CORRECT, 200);
        answer(me, practiceId, practice.at("/questions/1"), WRONG, 200);
        answer(me, practiceId, practice.at("/questions/2"), WRONG, 200);

        JsonNode set1 = stats(me).get(0);
        assertThat(set1.get("weakCount").asLong()).isEqualTo(2);
        assertThat(set1.get("answered").asLong()).isEqualTo(3);
        assertThat(set1.get("correct").asLong()).isEqualTo(1);
        assertThat(set1.get("covered").asLong()).isEqualTo(3);
        assertThat(set1.get("total").asLong()).isEqualTo(222);
        JsonNode part1 = set1.at("/sections/0");
        assertThat(part1.get("section").asText()).isEqualTo(PART1);
        assertThat(part1.get("total").asLong()).isEqualTo(162);
        assertThat(part1.get("covered").asLong()).isEqualTo(3);
        assertThat(set1.at("/sections/1/answered").asLong()).isZero();

        // Ôn câu hay sai: đúng 2 câu Q2, Q3
        JsonNode weak = postJson(me, "/api/attempts", "{\"quizSetId\":1,\"mode\":\"PRACTICE\",\"weakOnly\":true}", 201);
        assertThat(weak.get("questions")).hasSize(2);
        assertThat(weak.at("/questions/0/questionNo").asInt()).isEqualTo(2);
        assertThat(weak.at("/questions/1/questionNo").asInt()).isEqualTo(3);

        // Làm đúng Q2 → Q2 rời danh sách hay sai
        answer(me, weak.at("/summary/id").asLong(), weak.at("/questions/0"), CORRECT, 200);
        assertThat(stats(me).get(0).get("weakCount").asLong()).isEqualTo(1);

        // Người khác không có câu hay sai; không được kết hợp với "làm lại câu sai"
        postJson(UUID.randomUUID().toString(), "/api/attempts",
                "{\"quizSetId\":1,\"mode\":\"PRACTICE\",\"weakOnly\":true}", 400);
        postJson(me, "/api/attempts",
                "{\"quizSetId\":1,\"mode\":\"PRACTICE\",\"weakOnly\":true,\"retryOfAttemptId\":" + practiceId + "}", 400);
    }

    /** Bài thi chưa nộp không được lộ đúng sai qua thống kê hay danh sách câu hay sai. */
    @Test
    void unsubmittedExamAnswersAreNotCounted() throws Exception {
        JsonNode exam = postJson(me, "/api/attempts", "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":2}", 201);
        long examId = exam.at("/summary/id").asLong();
        answer(me, examId, exam.at("/questions/0"), 0, 200);
        answer(me, examId, exam.at("/questions/1"), 1, 200);

        JsonNode set2 = stats(me).get(1);
        assertThat(set2.get("answered").asLong()).isZero();
        assertThat(set2.get("weakCount").asLong()).isZero();
        assertThat(set2.at("/sections/0").has("section")).isFalse(); // đề không chia phần (null bị bỏ khỏi JSON)

        JsonNode submitted = postJson(me, "/api/attempts/" + examId + "/submit", "", 200);
        set2 = stats(me).get(1);
        assertThat(set2.get("answered").asLong()).isEqualTo(2);
        assertThat(set2.get("correct").asLong()).isEqualTo(submitted.at("/summary/correctCount").asLong());
        assertThat(set2.get("weakCount").asLong()).isEqualTo(2 - set2.get("correct").asLong());
    }

    @Test
    void timedExamRejectsAnswersAfterDeadlineButAllowsSubmit() throws Exception {
        postJson(me, "/api/attempts", "{\"quizSetId\":2,\"mode\":\"PRACTICE\",\"timeLimitMinutes\":10}", 400);
        postJson(me, "/api/attempts", "{\"quizSetId\":2,\"mode\":\"EXAM\",\"timeLimitMinutes\":0}", 400);

        JsonNode exam = postJson(me, "/api/attempts",
                "{\"quizSetId\":2,\"mode\":\"EXAM\",\"questionCount\":2,\"timeLimitMinutes\":1}", 201);
        long examId = exam.at("/summary/id").asLong();
        Instant startedAt = Instant.parse(exam.at("/summary/startedAt").asText());
        assertThat(Instant.parse(exam.at("/summary/deadline").asText())).isEqualTo(startedAt.plusSeconds(60));

        answer(me, examId, exam.at("/questions/0"), 0, 200);

        clock.advance(Duration.ofSeconds(70));
        answer(me, examId, exam.at("/questions/1"), 0, 409);

        JsonNode result = postJson(me, "/api/attempts/" + examId + "/submit", "", 200);
        assertThat(result.at("/questions/0/selectedOptionId").isNumber()).isTrue();
        assertThat(result.at("/questions/1/selectedOptionId").isMissingNode()).isTrue();

        // Lịch sử cũng trả hạn nộp
        String history = mvc.perform(as(me, get("/api/attempts"))).andReturn().getResponse()
                .getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        assertThat(objectMapper.readTree(history).at("/data/0/deadline").asText()).endsWith("Z");
    }

    @Test
    void reportQuestionOncePerPerson() throws Exception {
        String url = "/api/questions/100001/reports";
        String body = "{\"reason\":\"WRONG_ANSWER\",\"note\":\"  Đáp án C có vẻ chưa đúng  \"}";

        postJson(me, url, body, 201);
        postJson(me, url, body, 409);
        postJson(UUID.randomUUID().toString(), url, "{\"reason\":\"TYPO\"}", 201);

        postJson(me, "/api/questions/999999/reports", body, 404);
        postJson(me, url, "{\"reason\":\"NOT_A_REASON\"}", 400);
        postJson(me, url, "{\"note\":\"thiếu loại lỗi\"}", 400);
        mvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void statsRequireClientId() throws Exception {
        mvc.perform(get("/api/stats")).andExpect(status().isBadRequest());
        JsonNode fresh = stats(UUID.randomUUID().toString());
        assertThat(fresh).hasSize(2);
        assertThat(fresh.get(0).get("answered").asLong()).isZero();
        assertThat(fresh.get(0).get("sections")).hasSize(5);
    }

    private JsonNode stats(String clientId) throws Exception {
        String json = mvc.perform(as(clientId, get("/api/stats")))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        return objectMapper.readTree(json).get("data");
    }
}
