package io.github.kacper47.dategame.game;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** Request and response bodies of the game endpoints. Days: 1 = Monday ... 7 = Sunday. */
public final class GameApi {

    private GameApi() {
    }

    public record StartGameRequest(@NotNull DateRange range) {
    }

    public record AnswerRequest(@NotNull @Min(1) Integer position,
                                @NotNull @Min(1) @Max(7) Integer day) {
    }

    /** A question as the player sees it: no correct answer inside. */
    public record QuestionView(int position, LocalDate date) {

        static QuestionView from(Question question) {
            return question == null ? null : new QuestionView(question.getPosition(), question.getQuestionDate());
        }
    }

    public record StartGameResponse(UUID gameId, DateRange range, int questionCount, QuestionView question) {
    }

    /** @param next null when the game has just finished; then result is filled in */
    public record AnswerResponse(boolean correct, int correctDay, int answerTimeMs,
                                 QuestionView next, boolean finished, GameResult result) {
    }

    public record GameResult(int correctCount, int wrongCount, int durationMs, int penaltyMs, int finalTimeMs) {

        static GameResult from(Game game) {
            if (!game.isFinished()) {
                return null;
            }
            int wrong = game.getQuestions().size() - game.getCorrectCount();
            return new GameResult(game.getCorrectCount(), wrong, game.getDurationMs(),
                    GameRules.penaltyMs(wrong), game.getFinalTimeMs());
        }
    }

    public record AnsweredQuestion(int position, LocalDate date, int correctDay, int answerDay,
                                   boolean correct, int answerTimeMs) {

        static AnsweredQuestion from(Question q) {
            return new AnsweredQuestion(q.getPosition(), q.getQuestionDate(), q.getCorrectDay(),
                    q.getAnswerDay(), q.isCorrect(), q.getAnswerTimeMs());
        }
    }

    /** @param currentQuestion only while the game is in progress */
    public record GameDetails(UUID id, DateRange range, GameStatus status, int questionCount,
                              Instant startedAt, Instant finishedAt, GameResult result, List<AnsweredQuestion> answered, QuestionView currentQuestion) {
    }

    public record GameSummary(UUID id, DateRange range, GameStatus status, Instant startedAt, Instant finishedAt,
                              Integer correctCount, Integer finalTimeMs) {
    }

    /** @param accuracyPercent null before the first answer */
    public record PlayerStats(long gamesStarted, long gamesFinished, long answers, long correctAnswers,
                              Double accuracyPercent, List<RangeBest> bestByRange) {
    }

    public record RangeBest(DateRange range, long finishedGames, int bestFinalTimeMs) {
    }
}
