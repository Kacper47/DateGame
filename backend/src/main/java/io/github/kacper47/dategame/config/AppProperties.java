package io.github.kacper47.dategame.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("app")
public record AppProperties(@Valid @NotNull Jwt jwt, @Valid @NotNull Cookie cookie, @Valid @NotNull Cors cors) {

    /**
     * @param secret HMAC key for signing tokens; set it with the APP_JWT_SECRET environment variable
     * @param ttl    how long an access token stays valid
     */
    public record Jwt(
            @NotNull @Size(min = 32, message = "must have at least 32 characters (set APP_JWT_SECRET)") String secret,
            @NotNull Duration ttl) {
    }

    /**
     * @param secure send the auth cookie only over HTTPS; must be true in production,
     *               false only for local development over plain http
     */
    public record Cookie(boolean secure) {
    }

    public record Cors(@NotNull List<String> allowedOrigins) {
    }
}
