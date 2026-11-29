package io.github.kacper47.dategame.auth;

public record TokenResponse(String accessToken, String tokenType, long expiresIn) {
}
