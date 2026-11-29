package io.github.kacper47.dategame.leaderboard;

import io.github.kacper47.dategame.game.DateRange;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import org.springframework.stereotype.Service;

@Service
public class LeaderboardService {

    static final ZoneId WEEK_ZONE = ZoneId.of("Europe/Warsaw");

    private final LeaderboardRepository repository;
    private final Clock clock;

    public LeaderboardService(LeaderboardRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    public LeaderboardResponse leaderboard(DateRange range, LeaderboardPeriod period, int limit) {
        Instant since = switch (period) {
            case ALL -> Instant.EPOCH;
            case WEEK -> startOfWeek(clock.instant());
        };
        return new LeaderboardResponse(range, period, repository.top(range, since, limit));
    }

    /** Monday 00:00 in Poland for the week that contains the given moment. */
    static Instant startOfWeek(Instant now) {
        LocalDate monday = LocalDate.ofInstant(now, WEEK_ZONE)
                .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        return monday.atStartOfDay(WEEK_ZONE).toInstant();
    }
}
