package com.claudequiz.common.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/**
 * Mọi thời điểm lưu DB là UTC (cột DATETIME, kết nối {@code connectionTimeZone=UTC}),
 * không phụ thuộc múi giờ của máy chạy backend. API trả {@link java.time.Instant} có hậu tố Z.
 */
@Configuration
public class TimeConfig {

    @Bean
    public Clock clock() {
        return Clock.systemUTC();
    }
}
