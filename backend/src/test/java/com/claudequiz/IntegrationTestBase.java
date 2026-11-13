package com.claudequiz;

import org.junit.jupiter.api.AfterEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.mysql.MySQLContainer;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Nền cho test tích hợp: MySQL thật (một container dùng chung cho mọi lớp test, khởi động một lần),
 * đầy đủ migration kể cả dữ liệu seed, và đồng hồ tua được.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(IntegrationTestBase.TestClockConfig.class)
public abstract class IntegrationTestBase {

    protected static final String CLIENT_HEADER = "X-Client-Id";

    @ServiceConnection
    static final MySQLContainer MYSQL = new MySQLContainer("mysql:8.4");

    static {
        MYSQL.start();
    }

    @TestConfiguration
    static class TestClockConfig {
        @Bean
        @Primary
        MutableClock testClock() {
            return new MutableClock();
        }
    }

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    protected MutableClock clock;

    /** Mỗi test một định danh riêng để dữ liệu giữa các test không lẫn vào nhau. */
    protected final String me = UUID.randomUUID().toString();

    @AfterEach
    void resetClock() {
        clock.reset();
    }

    protected static MockHttpServletRequestBuilder as(String clientId, MockHttpServletRequestBuilder req) {
        return req.header(CLIENT_HEADER, clientId);
    }

    protected static String answerBody(JsonNode question, int optionIndex) {
        return "{\"questionId\":" + question.get("questionId").asLong() + ",\"optionId\":"
                + question.at("/options/" + optionIndex + "/id").asLong() + "}";
    }

    protected JsonNode postJson(String clientId, String url, String body, int expectedStatus) throws Exception {
        String json = mvc.perform(as(clientId, post(url)).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().is(expectedStatus))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(json).get("data");
    }

    protected JsonNode answer(String clientId, long attemptId, JsonNode question, int optionIndex, int expectedStatus)
            throws Exception {
        String json = mvc.perform(as(clientId, put("/api/attempts/{id}/answers", attemptId))
                        .contentType(MediaType.APPLICATION_JSON).content(answerBody(question, optionIndex)))
                .andExpect(status().is(expectedStatus))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(json).get("data");
    }
}
