package io.github.kacper47.dategame.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import io.github.kacper47.dategame.IntegrationTest;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;

class AuthIntegrationTest extends IntegrationTest {

    @Test
    void registeredPlayerKeepsTheUsernameCaseAndTheUserRole() throws Exception {
        mvc.perform(post("/api/auth/register").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("Kacper_47", PASSWORD)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("Kacper_47"))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void registrationLogsThePlayerInStraightAway() throws Exception {
        Cookie cookie = mvc.perform(post("/api/auth/register").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("kacper", PASSWORD)))
                .andExpect(status().isCreated())
                .andExpect(cookie().httpOnly("access_token", true))
                .andReturn().getResponse().getCookie("access_token");

        mvc.perform(get("/api/me").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("kacper"));
    }

    @Test
    void usernameIsTakenRegardlessOfLetterCase() throws Exception {
        register("Kacper");

        mvc.perform(post("/api/auth/register").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("kACPER", PASSWORD)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Username is already taken"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"ab", "name-with-dash", "twenty_one_characters", "spa ce"})
    void rejectsInvalidUsernames(String username) throws Exception {
        mvc.perform(post("/api/auth/register").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials(username, PASSWORD)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.username").exists());
    }

    @ParameterizedTest
    @ValueSource(strings = {"short", "this-password-has-31-characters"})
    void rejectsPasswordsOutsideEightToThirtyCharacters(String password) throws Exception {
        mvc.perform(post("/api/auth/register").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("kacper", password)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    void loginIgnoresUsernameCaseAndTheCookieOpensTheProfile() throws Exception {
        register("Kacper");
        Cookie cookie = loginAs("kacper");

        mvc.perform(get("/api/me").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("Kacper"));
    }

    @Test
    void tokenCookieIsHttpOnlyAndLimitedToTheApi() throws Exception {
        register("kacper");
        Cookie cookie = loginAs("kacper");

        assertThat(cookie.isHttpOnly()).isTrue();
        assertThat(cookie.getPath()).isEqualTo("/api");
        assertThat(cookie.getAttribute("SameSite")).isEqualTo("Lax");
        assertThat(cookie.getMaxAge()).isEqualTo(24 * 60 * 60);
    }

    @Test
    void apiClientsCanSendTheSameTokenAsABearerHeader() throws Exception {
        register("kacper");
        String token = loginAs("kacper").getValue();

        mvc.perform(get("/api/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
        // no CSRF token needed with the header: browsers never add it to cross-site requests
        mvc.perform(post("/api/games").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"range": "RANGE_2000_2030"}
                                """))
                .andExpect(status().isCreated());
    }

    @Test
    void writesWithTheCookieNeedTheCsrfToken() throws Exception {
        register("kacper");
        Cookie cookie = loginAs("kacper");

        mvc.perform(post("/api/games").cookie(cookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"range": "RANGE_2000_2030"}
                                """))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/games").cookie(cookie).with(xsrf("token-in-cookie", "different-token"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"range": "RANGE_2000_2030"}
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void browsersSendAnOriginHeaderAndOnlyAllowedOriginsGetThrough() throws Exception {
        // the default MockMvc host is http://localhost, so this Origin means "the same site"
        mvc.perform(post("/api/auth/register").with(xsrf()).header("Origin", "http://localhost")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("same_site", PASSWORD)))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/auth/register").with(xsrf()).header("Origin", "http://localhost:5173")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("vite_dev", PASSWORD)))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/auth/register").with(xsrf()).header("Origin", "http://evil.example")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("evil", PASSWORD)))
                .andExpect(status().isForbidden());
    }

    @Test
    void csrfEndpointHandsOutAReadableTokenCookie() throws Exception {
        mvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isNoContent())
                .andExpect(cookie().exists("XSRF-TOKEN"))
                .andExpect(cookie().httpOnly("XSRF-TOKEN", false));
    }

    @Test
    void logoutRemovesTheCookie() throws Exception {
        mvc.perform(post("/api/auth/logout").with(xsrf()))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge("access_token", 0));
    }

    @Test
    void anOldCookieDoesNotBlockLoggingInAgain() throws Exception {
        register("kacper");
        Cookie stale = new Cookie("access_token", "expired-or-forged-token");

        mvc.perform(get("/api/me").cookie(stale)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").with(xsrf()).cookie(stale)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("kacper", PASSWORD)))
                .andExpect(status().isOk());
    }

    @Test
    void wrongPasswordAndUnknownUserGetTheSameAnswer() throws Exception {
        register("kacper");

        mvc.perform(post("/api/auth/login").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("kacper", "wrong-password")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Invalid username or password"));
        mvc.perform(post("/api/auth/login").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials("nobody", PASSWORD)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Invalid username or password"));
    }

    @Test
    void profileRequiresAValidToken() throws Exception {
        mvc.perform(get("/api/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/me").cookie(new Cookie("access_token", "not-a-real-token")))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/me").header("Authorization", "Bearer not-a-real-token"))
                .andExpect(status().isUnauthorized());
    }

    private Cookie loginAs(String username) throws Exception {
        return mvc.perform(post("/api/auth/login").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials(username, PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").doesNotExist())
                .andReturn().getResponse().getCookie("access_token");
    }
}
