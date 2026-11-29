package io.github.kacper47.dategame.auth;

import io.github.kacper47.dategame.config.AppProperties;
import java.time.Duration;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

/**
 * The access token lives in an HttpOnly cookie: JavaScript in the page cannot read it, so an XSS bug
 * cannot steal it. The browser sends it only to /api, and SameSite=Lax keeps it out of most
 * cross-site requests (the CSRF token in {@link SecurityConfig} covers the rest).
 */
@Component
public class AuthCookies {

    public static final String ACCESS_TOKEN = "access_token";
    private static final String PATH = "/api";

    private final AppProperties properties;

    public AuthCookies(AppProperties properties) {
        this.properties = properties;
    }

    public ResponseCookie accessToken(String token) {
        return base(token).maxAge(properties.jwt().ttl()).build();
    }

    /** An expired cookie with the same name and path makes the browser delete it. */
    public ResponseCookie cleared() {
        return base("").maxAge(Duration.ZERO).build();
    }

    private ResponseCookie.ResponseCookieBuilder base(String value) {
        return ResponseCookie.from(ACCESS_TOKEN, value)
                .httpOnly(true)
                .secure(properties.cookie().secure())
                .sameSite("Lax")
                .path(PATH);
    }
}
