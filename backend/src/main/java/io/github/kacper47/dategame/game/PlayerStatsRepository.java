package io.github.kacper47.dategame.game;

import io.github.kacper47.dategame.game.GameApi.PlayerStats;
import io.github.kacper47.dategame.game.GameApi.RangeBest;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Statistics computed with plain SQL aggregates instead of loading every game into memory. */
@Repository
public class PlayerStatsRepository {

    private final JdbcClient jdbc;

    public PlayerStatsRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public PlayerStats statsFor(Long userId) {
        record Counts(long gamesStarted, long gamesFinished, long answers, long correctAnswers) {
        }

        // Abandoned games count too, so stopping a bad game does not improve your accuracy.
        Counts counts = jdbc.sql("""
                        SELECT
                            (SELECT count(*) FROM games WHERE user_id = :userId)                           AS games_started,
                            (SELECT count(*) FROM games WHERE user_id = :userId AND finished_at IS NOT NULL) AS games_finished,
                            count(q.answer_day)                                                          AS answers,
                            count(*) FILTER (WHERE q.answer_day = q.correct_day)                         AS correct_answers
                        FROM questions q
                        JOIN games g ON g.id = q.game_id
                        WHERE g.user_id = :userId
                        """)
                .param("userId", userId)
                .query((rs, rowNum) -> new Counts(rs.getLong("games_started"), rs.getLong("games_finished"),
                        rs.getLong("answers"), rs.getLong("correct_answers")))
                .single();

        List<RangeBest> bestByRange = jdbc.sql("""
                        SELECT date_range, count(*) AS finished_games, min(final_time_ms) AS best_final_time_ms
                        FROM games
                        WHERE user_id = :userId AND finished_at IS NOT NULL
                        GROUP BY date_range
                        ORDER BY date_range
                        """)
                .param("userId", userId)
                .query((rs, rowNum) -> new RangeBest(DateRange.valueOf(rs.getString("date_range")),
                        rs.getLong("finished_games"), rs.getInt("best_final_time_ms")))
                .list();

        Double accuracy = counts.answers() == 0
                ? null
                : Math.round(1000.0 * counts.correctAnswers() / counts.answers()) / 10.0;
        return new PlayerStats(counts.gamesStarted(), counts.gamesFinished(), counts.answers(),
                counts.correctAnswers(), accuracy, bestByRange);
    }
}
