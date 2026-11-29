package io.github.kacper47.dategame.leaderboard;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class LeaderboardServiceTest {

    @Test
    void weekStartsOnMondayMidnightPolishTime() {
        // Wednesday 2026-12-02 12:00 UTC -> Monday 2026-11-30 00:00 in Warsaw (23:00 UTC on Sunday)
        Instant start = LeaderboardService.startOfWeek(Instant.parse("2026-12-02T12:00:00Z"));

        assertThat(start).isEqualTo(Instant.parse("2026-11-29T23:00:00Z"));
    }

    @Test
    void sundayLateEveningUtcIsAlreadyTheNextWeekInPoland() {
        // Sunday 2026-12-06 23:30 UTC is Monday 00:30 in Warsaw, so a new week has started
        Instant start = LeaderboardService.startOfWeek(Instant.parse("2026-12-06T23:30:00Z"));

        assertThat(start).isEqualTo(Instant.parse("2026-12-06T23:00:00Z"));
    }
}
