package io.github.kacper47.dategame.auth;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotNull
        @Pattern(regexp = "[A-Za-z0-9_]{3,20}", message = "must be 3-20 characters: letters, digits or _")
        String username,

        @NotNull
        @Size(min = 8, max = 30, message = "must be 8-30 characters")
        String password) {
}
