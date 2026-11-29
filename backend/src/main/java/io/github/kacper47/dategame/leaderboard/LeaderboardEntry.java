package io.github.kacper47.dategame.leaderboard;

import java.time.Instant;

public record LeaderboardEntry(int rank, String username, int finalTimeMs, int correctCount, Instant finishedAt) {
}
