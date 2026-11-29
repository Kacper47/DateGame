package io.github.kacper47.dategame.game;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import io.github.kacper47.dategame.IntegrationTest;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

class GameFlowIntegrationTest extends IntegrationTest {

    @Test
    void playsAFullGameWithCorrectAnswers() throws Exception {
        Cookie auth = registerAndLogin("kacper");
        MvcResult started = startGame(auth, "RANGE_2000_2030")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.questionCount").value(GameRules.QUESTION_COUNT))
                .andExpect(jsonPath("$.question.position").value(1))
                .andReturn();
        String gameId = read(started, "$.gameId");
        String date = read(started, "$.question.date");

        MvcResult last = null;
        for (int position = 1; position <= GameRules.QUESTION_COUNT; position++) {
            assertThat(LocalDate.parse(date).getYear()).isBetween(2000, 2030);
            last = answer(auth, gameId, position, correctDay(date))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.correct").value(true))
                    .andReturn();
            if (position < GameRules.QUESTION_COUNT) {
                date = read(last, "$.next.date");
            }
        }

        assertThat((Boolean) read(last, "$.finished")).isTrue();
        assertThat((Integer) read(last, "$.result.correctCount")).isEqualTo(GameRules.QUESTION_COUNT);
        assertThat((Integer) read(last, "$.result.penaltyMs")).isZero();
        assertThat((Integer) read(last, "$.result.finalTimeMs"))
                .isEqualTo((Integer) read(last, "$.result.durationMs"));

        mvc.perform(get("/api/games/{id}", gameId).cookie(auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FINISHED"))
                .andExpect(jsonPath("$.answered.length()").value(GameRules.QUESTION_COUNT))
                .andExpect(jsonPath("$.currentQuestion").doesNotExist());
    }

    @Test
    void everyWrongAnswerAddsThePenalty() throws Exception {
        Cookie auth = registerAndLogin("kacper");
        MvcResult last = playWholeGame(auth, "RANGE_1950_2050", false);

        int durationMs = read(last, "$.result.durationMs");
        assertThat((Integer) read(last, "$.result.correctCount")).isZero();
        assertThat((Integer) read(last, "$.result.finalTimeMs")).isEqualTo(durationMs + GameRules.penaltyMs(GameRules.QUESTION_COUNT));
    }

    @Test
    void doesNotRevealTheCorrectDayOfUnansweredQuestions() throws Exception {
        Cookie auth = registerAndLogin("kacper");
        String gameId = read(startGame(auth, "RANGE_2000_2030").andReturn(), "$.gameId");

        mvc.perform(get("/api/games/{id}", gameId).cookie(auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.questionCount").value(GameRules.QUESTION_COUNT))
                .andExpect(jsonPath("$.answered.length()").value(0))
                .andExpect(jsonPath("$.currentQuestion.position").value(1))
                .andExpect(jsonPath("$.currentQuestion.correctDay").doesNotExist());
    }

    @Test
    void rejectsAnAnswerForTheWrongQuestionAndASecondAnswerForTheSameOne() throws Exception {
        Cookie auth = registerAndLogin("kacper");
        MvcResult started = startGame(auth, "RANGE_2000_2030").andReturn();
        String gameId = read(started, "$.gameId");

        answer(auth, gameId, 2, 1).andExpect(status().isConflict());
        answer(auth, gameId, 1, correctDay(read(started, "$.question.date"))).andExpect(status().isOk());
        answer(auth, gameId, 1, 1)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Expected an answer for question 2"));
    }

    @Test
    void anotherPlayerCannotSeeOrAnswerMyGame() throws Exception {
        Cookie mine = registerAndLogin("kacper");
        Cookie theirs = registerAndLogin("ola");
        String gameId = read(startGame(mine, "RANGE_2000_2030").andReturn(), "$.gameId");

        mvc.perform(get("/api/games/{id}", gameId).cookie(theirs))
                .andExpect(status().isForbidden());
        answer(theirs, gameId, 1, 1).andExpect(status().isForbidden());
    }

    @Test
    void startingANewGameAbandonsThePreviousOne() throws Exception {
        Cookie auth = registerAndLogin("kacper");
        String oldGame = read(startGame(auth, "RANGE_2000_2030").andReturn(), "$.gameId");
        startGame(auth, "RANGE_2000_2030").andExpect(status().isCreated());

        answer(auth, oldGame, 1, 1).andExpect(status().isConflict());
        mvc.perform(get("/api/games/{id}", oldGame).cookie(auth))
                .andExpect(jsonPath("$.status").value("ABANDONED"));
    }

    @Test
    void unknownGameAndMissingTokenAreRejected() throws Exception {
        Cookie auth = registerAndLogin("kacper");

        mvc.perform(get("/api/games/{id}", "00000000-0000-0000-0000-000000000000").cookie(auth))
                .andExpect(status().isNotFound());
        startGame(null, "RANGE_2000_2030").andExpect(status().isUnauthorized());
        startGame(auth, "RANGE_1_9999").andExpect(status().isBadRequest());
    }

    @Test
    void historyAndStatsShowThePlayersGames() throws Exception {
        Cookie auth = registerAndLogin("kacper");
        playWholeGame(auth, "RANGE_2000_2030", true);
        startGame(auth, "RANGE_1950_2050"); // left unfinished

        mvc.perform(get("/api/me/games").cookie(auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[0].range").value("RANGE_1950_2050"))
                .andExpect(jsonPath("$.content[0].status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.content[1].status").value("FINISHED"));

        mvc.perform(get("/api/me/stats").cookie(auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.gamesStarted").value(2))
                .andExpect(jsonPath("$.gamesFinished").value(1))
                .andExpect(jsonPath("$.answers").value(GameRules.QUESTION_COUNT))
                .andExpect(jsonPath("$.accuracyPercent").value(100.0))
                .andExpect(jsonPath("$.bestByRange[0].range").value("RANGE_2000_2030"));
    }

    @Test
    void leaderboardShowsEachPlayersBestGameFastestFirst() throws Exception {
        Cookie kacper = registerAndLogin("kacper");
        Cookie ola = registerAndLogin("Ola");
        playWholeGame(kacper, "RANGE_2000_2030", false); // all wrong: at least 70 s
        playWholeGame(kacper, "RANGE_2000_2030", true);  // best game of kacper
        playWholeGame(ola, "RANGE_2000_2030", false);
        playWholeGame(ola, "RANGE_1950_2050", true);     // other range, other leaderboard

        mvc.perform(get("/api/leaderboard").param("range", "RANGE_2000_2030"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries.length()").value(2))
                .andExpect(jsonPath("$.entries[0].rank").value(1))
                .andExpect(jsonPath("$.entries[0].username").value("kacper"))
                .andExpect(jsonPath("$.entries[0].correctCount").value(GameRules.QUESTION_COUNT))
                .andExpect(jsonPath("$.entries[1].username").value("Ola"));

        mvc.perform(get("/api/leaderboard").param("range", "RANGE_1950_2050").param("period", "WEEK"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries.length()").value(1))
                .andExpect(jsonPath("$.entries[0].username").value("Ola"));
    }

    private ResultActions startGame(Cookie auth, String range) throws Exception {
        var request = post("/api/games").with(xsrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"range": "%s"}
                        """.formatted(range));
        if (auth != null) {
            request.cookie(auth);
        }
        return mvc.perform(request);
    }

    private ResultActions answer(Cookie auth, String gameId, int position, int day) throws Exception {
        return mvc.perform(post("/api/games/{id}/answers", gameId).with(xsrf())
                .cookie(auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"position": %d, "day": %d}
                        """.formatted(position, day)));
    }

    /** Plays all questions and returns the response to the last answer. */
    private MvcResult playWholeGame(Cookie auth, String range, boolean correctly) throws Exception {
        MvcResult started = startGame(auth, range).andExpect(status().isCreated()).andReturn();
        String gameId = read(started, "$.gameId");
        String date = read(started, "$.question.date");
        MvcResult last = null;
        for (int position = 1; position <= GameRules.QUESTION_COUNT; position++) {
            int day = correctly ? correctDay(date) : correctDay(date) % 7 + 1;
            last = answer(auth, gameId, position, day).andExpect(status().isOk()).andReturn();
            if (position < GameRules.QUESTION_COUNT) {
                date = read(last, "$.next.date");
            }
        }
        return last;
    }

    private static int correctDay(String isoDate) {
        return LocalDate.parse(isoDate).getDayOfWeek().getValue();
    }
}
