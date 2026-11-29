package io.github.kacper47.dategame.game;

import java.time.Duration;

/** Rules of a ranked game, the same as in the timed mode of the frontend. */
public final class GameRules {

    public static final int QUESTION_COUNT = 7;
    /** High enough that guessing quickly never beats answering correctly. */
    public static final Duration WRONG_ANSWER_PENALTY = Duration.ofSeconds(20);
    /** An unfinished game older than this can no longer be continued. */
    public static final Duration TIMEOUT = Duration.ofMinutes(30);

    private GameRules() {
    }

    public static int penaltyMs(int wrongAnswers) {
        return Math.toIntExact(WRONG_ANSWER_PENALTY.toMillis() * wrongAnswers);
    }

    /** The leaderboard value: real playing time plus the penalty for every wrong answer. */
    public static int finalTimeMs(int durationMs, int wrongAnswers) {
        return durationMs + penaltyMs(wrongAnswers);
    }
}
