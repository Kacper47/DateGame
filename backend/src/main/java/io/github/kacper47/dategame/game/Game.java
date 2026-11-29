package io.github.kacper47.dategame.game;

import io.github.kacper47.dategame.user.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * One ranked game. Holds the rules of answering, so they can be unit-tested without a database.
 */
@Entity
@Table(name = "games")
public class Game {

    /** Random UUID, because the id is visible in URLs (/api/games/{id}). */
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "date_range", nullable = false, length = 20)
    private DateRange dateRange;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;

    @Column(name = "duration_ms")
    private Integer durationMs;

    @Column(name = "correct_count")
    private Integer correctCount;

    @Column(name = "final_time_ms")
    private Integer finalTimeMs;

    @OneToMany(mappedBy = "game", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<Question> questions = new ArrayList<>();

    protected Game() {
        // for JPA
    }

    public static Game start(User user, DateRange dateRange, List<LocalDate> dates, Instant now) {
        Game game = new Game();
        game.id = UUID.randomUUID();
        game.user = user;
        game.dateRange = dateRange;
        game.startedAt = now;
        for (int i = 0; i < dates.size(); i++) {
            game.questions.add(new Question(game, i + 1, dates.get(i)));
        }
        return game;
    }

    /**
     * Records the answer to the current question. The time is measured on the server: a question
     * is shown when the previous one is answered (the first one when the game starts).
     */
    public AnswerOutcome answer(int position, int day, Instant now) {
        if (isFinished()) {
            throw new GameRuleException("Game is already finished");
        }
        if (isExpired(now)) {
            throw new GameRuleException("Game has expired");
        }
        Question question = currentQuestion().orElseThrow(() -> new GameRuleException("No question to answer"));
        if (question.getPosition() != position) {
            throw new GameRuleException("Expected an answer for question " + question.getPosition());
        }

        Instant shownAt = startedAt.plusMillis(answeredTimeMs());
        int timeMs = Math.toIntExact(Math.max(0, Duration.between(shownAt, now).toMillis()));
        question.recordAnswer(day, timeMs);

        Optional<Question> next = currentQuestion();
        if (next.isEmpty()) {
            finish(now);
        }
        return new AnswerOutcome(question, next.orElse(null));
    }

    private void finish(Instant now) {
        finishedAt = now;
        durationMs = Math.toIntExact(Duration.between(startedAt, now).toMillis());
        correctCount = (int) questions.stream().filter(Question::isCorrect).count();
        finalTimeMs = GameRules.finalTimeMs(durationMs, questions.size() - correctCount);
    }

    private long answeredTimeMs() {
        return questions.stream()
                .filter(Question::isAnswered)
                .mapToLong(Question::getAnswerTimeMs)
                .sum();
    }

    public Optional<Question> currentQuestion() {
        return questions.stream().filter(q -> !q.isAnswered()).findFirst();
    }

    public boolean isFinished() {
        return finishedAt != null;
    }

    public boolean isExpired(Instant now) {
        return !isFinished() && !now.isBefore(startedAt.plus(GameRules.TIMEOUT));
    }

    /** @param replaced true when the player has started a newer game since this one */
    public GameStatus status(Instant now, boolean replaced) {
        if (isFinished()) {
            return GameStatus.FINISHED;
        }
        return replaced || isExpired(now) ? GameStatus.ABANDONED : GameStatus.IN_PROGRESS;
    }

    public boolean isOwnedBy(Long userId) {
        return user.getId().equals(userId);
    }

    public UUID getId() {
        return id;
    }

    public DateRange getDateRange() {
        return dateRange;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getFinishedAt() {
        return finishedAt;
    }

    public Integer getDurationMs() {
        return durationMs;
    }

    public Integer getCorrectCount() {
        return correctCount;
    }

    public Integer getFinalTimeMs() {
        return finalTimeMs;
    }

    public List<Question> getQuestions() {
        return List.copyOf(questions);
    }
}
