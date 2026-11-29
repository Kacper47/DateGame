package io.github.kacper47.dategame.game;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.github.kacper47.dategame.user.Role;
import io.github.kacper47.dategame.user.User;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

class GameTest {

    private static final Instant START = Instant.parse("2026-12-01T18:00:00Z");
    // 2026-12-01 is a Tuesday (2), 2000-01-01 a Saturday (6), 1969-07-20 a Sunday (7)
    private static final List<LocalDate> DATES = List.of(
            LocalDate.of(2026, 12, 1), LocalDate.of(2000, 1, 1), LocalDate.of(1969, 7, 20));

    private final User player = new User("kacper", "hash", Role.USER, START);

    @Test
    void storesTheCorrectDayOfWeekForEveryQuestion() {
        Game game = Game.start(player, DateRange.RANGE_1950_2050, DATES, START);

        assertThat(game.getQuestions()).extracting(Question::getCorrectDay).containsExactly(2, 6, 7);
    }

    @Test
    void measuresEachAnswerFromTheMomentTheQuestionWasShown() {
        Game game = Game.start(player, DateRange.RANGE_1950_2050, DATES, START);

        AnswerOutcome first = game.answer(1, 2, START.plusSeconds(4));
        AnswerOutcome second = game.answer(2, 6, START.plusSeconds(11));

        assertThat(first.answered().getAnswerTimeMs()).isEqualTo(4_000);
        assertThat(second.answered().getAnswerTimeMs()).isEqualTo(7_000);
        assertThat(second.next().getPosition()).isEqualTo(3);
    }

    @Test
    void finishesAfterTheLastAnswerAndAddsThePenaltyPerWrongAnswer() {
        Game game = Game.start(player, DateRange.RANGE_1950_2050, DATES, START);

        game.answer(1, 2, START.plusSeconds(5));   // correct
        game.answer(2, 1, START.plusSeconds(10));  // wrong
        AnswerOutcome last = game.answer(3, 7, START.plusSeconds(20)); // correct

        assertThat(last.next()).isNull();
        assertThat(game.isFinished()).isTrue();
        assertThat(game.getCorrectCount()).isEqualTo(2);
        assertThat(game.getDurationMs()).isEqualTo(20_000);
        assertThat(game.getFinalTimeMs()).isEqualTo(20_000 + GameRules.penaltyMs(1));
    }

    @Test
    void rejectsAnAnswerForAnotherThanTheCurrentQuestion() {
        Game game = Game.start(player, DateRange.RANGE_1950_2050, DATES, START);

        assertThatThrownBy(() -> game.answer(2, 6, START.plusSeconds(1)))
                .isInstanceOf(GameRuleException.class)
                .hasMessageContaining("question 1");
    }

    @Test
    void rejectsAnswersAfterTheGameHasFinished() {
        Game game = Game.start(player, DateRange.RANGE_1950_2050, List.of(DATES.getFirst()), START);
        game.answer(1, 2, START.plusSeconds(1));

        assertThatThrownBy(() -> game.answer(1, 2, START.plusSeconds(2)))
                .isInstanceOf(GameRuleException.class)
                .hasMessageContaining("finished");
    }

    @Test
    void expiresAfterThirtyMinutes() {
        Game game = Game.start(player, DateRange.RANGE_1950_2050, DATES, START);
        Instant tooLate = START.plus(GameRules.TIMEOUT);

        assertThat(game.status(START.plus(Duration.ofMinutes(29)), false)).isEqualTo(GameStatus.IN_PROGRESS);
        assertThat(game.status(tooLate, false)).isEqualTo(GameStatus.ABANDONED);
        assertThatThrownBy(() -> game.answer(1, 2, tooLate)).hasMessageContaining("expired");
    }

    @Test
    void isAbandonedWhenANewerGameWasStarted() {
        Game game = Game.start(player, DateRange.RANGE_1950_2050, DATES, START);

        assertThat(game.status(START.plusSeconds(1), true)).isEqualTo(GameStatus.ABANDONED);
    }
}
