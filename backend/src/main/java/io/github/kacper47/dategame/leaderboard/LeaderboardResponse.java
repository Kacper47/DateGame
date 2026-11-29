package io.github.kacper47.dategame.leaderboard;

import io.github.kacper47.dategame.game.DateRange;
import java.util.List;

public record LeaderboardResponse(DateRange range, LeaderboardPeriod period, List<LeaderboardEntry> entries) {
}
