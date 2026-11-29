package io.github.kacper47.dategame.user;

import java.time.Instant;

public record UserResponse(String username, Role role, Instant createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getUsername(), user.getRole(), user.getCreatedAt());
    }
}
