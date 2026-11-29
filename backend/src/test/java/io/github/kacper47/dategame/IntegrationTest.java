package io.github.kacper47.dategame;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import io.github.kacper47.dategame.auth.AuthCookies;
import jakarta.servlet.http.Cookie;
import java.util.Arrays;
import java.util.UUID;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/** Base for tests that go through HTTP, security and a real database. Every test starts with empty tables. */
@SpringBootTest(properties = "app.jwt.secret=test-secret-that-is-long-enough-for-hs256")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
public abstract class IntegrationTest {

    protected static final String PASSWORD = "secret-password";

    @Autowired
    protected MockMvc mvc;

    @Autowired
    private JdbcClient jdbc;

    @BeforeEach
    void cleanDatabase() {
        jdbc.sql("TRUNCATE questions, games, users RESTART IDENTITY CASCADE").update();
    }

    protected void register(String username) throws Exception {
        mvc.perform(post("/api/auth/register").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials(username, PASSWORD)))
                .andExpect(status().isCreated());
    }

    /** Registers and logs in the player; returns the auth cookie the browser would keep. */
    protected Cookie registerAndLogin(String username) throws Exception {
        register(username);
        MvcResult result = mvc.perform(post("/api/auth/login").with(xsrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(credentials(username, PASSWORD)))
                .andExpect(status().isOk())
                .andReturn();
        Cookie cookie = result.getResponse().getCookie(AuthCookies.ACCESS_TOKEN);
        assertThat(cookie).isNotNull();
        return cookie;
    }

    /**
     * Adds what the browser sends with every write: the XSRF-TOKEN cookie and the same value in the
     * X-XSRF-TOKEN header (double-submit). Used instead of spring-security-test's csrf(), which swaps
     * the token repository inside the shared filter and so changes the behaviour of later tests.
     */
    protected static RequestPostProcessor xsrf() {
        return xsrf(UUID.randomUUID().toString(), null);
    }

    protected static RequestPostProcessor xsrf(String cookieValue, String headerValue) {
        return request -> {
            Cookie[] existing = request.getCookies() == null ? new Cookie[0] : request.getCookies();
            request.setCookies(Stream.concat(Arrays.stream(existing), Stream.of(new Cookie("XSRF-TOKEN", cookieValue)))
                    .toArray(Cookie[]::new));
            request.addHeader("X-XSRF-TOKEN", headerValue == null ? cookieValue : headerValue);
            return request;
        };
    }

    protected static String credentials(String username, String password) {
        return """
                {"username": "%s", "password": "%s"}
                """.formatted(username, password);
    }

    protected static <T> T read(MvcResult result, String path) throws Exception {
        return JsonPath.read(result.getResponse().getContentAsString(), path);
    }
}
