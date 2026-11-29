package io.github.kacper47.dategame.auth;

import org.springframework.security.oauth2.jwt.Jwt;

/** Reads the logged-in player's id from the access token (the token subject). */
public final class CurrentUser {

    private CurrentUser() {
    }

    public static Long id(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}
