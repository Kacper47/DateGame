package io.github.kacper47.dategame.leaderboard;

import io.github.kacper47.dategame.game.DateRange;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.stream.IntStream;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class LeaderboardRepository {

    private final JdbcClient jdbc;

    public LeaderboardRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * Each player's best game (lowest final time) in the range, best players first.
     * DISTINCT ON keeps the first row per player in the inner ORDER BY, i.e. their best game.
     */
    public List<LeaderboardEntry> top(DateRange range, Instant since, int limit) {
        List<Row> rows = jdbc.sql("""
                        SELECT u.username, best.final_time_ms, best.correct_count, best.finished_at
                        FROM (
                            SELECT DISTINCT ON (g.user_id) g.user_id, g.final_time_ms, g.correct_count, g.finished_at
                            FROM games g
                            WHERE g.finished_at IS NOT NULL
                              AND g.date_range = :range
                              AND g.finished_at >= :since
                            ORDER BY g.user_id, g.final_time_ms, g.finished_at
                        ) best
                        JOIN users u ON u.id = best.user_id
                        ORDER BY best.final_time_ms, best.finished_at
                        LIMIT :limit
                        """)
                .param("range", range.name())
                .param("since", OffsetDateTime.ofInstant(since, ZoneOffset.UTC))
                .param("limit", limit)
                .query((rs, rowNum) -> new Row(rs.getString("username"), rs.getInt("final_time_ms"),
                        rs.getInt("correct_count"), rs.getObject("finished_at", OffsetDateTime.class).toInstant()))
                .list();

        // rank = place in the list; ties are broken by who finished first
        return IntStream.range(0, rows.size())
                .mapToObj(i -> rows.get(i).toEntry(i + 1))
                .toList();
    }

    private record Row(String username, int finalTimeMs, int correctCount, Instant finishedAt) {

        LeaderboardEntry toEntry(int rank) {
            return new LeaderboardEntry(rank, username, finalTimeMs, correctCount, finishedAt);
        }
    }
}
