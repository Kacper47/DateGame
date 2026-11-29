package io.github.kacper47.dategame.config;

import java.security.SecureRandom;
import java.time.Clock;
import java.util.random.RandomGenerator;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppConfig {

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }

    /** SecureRandom is thread-safe and makes the drawn dates hard to predict. */
    @Bean
    RandomGenerator randomGenerator() {
        return new SecureRandom();
    }
}
