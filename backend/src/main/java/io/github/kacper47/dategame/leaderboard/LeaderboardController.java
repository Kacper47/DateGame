package io.github.kacper47.dategame.leaderboard;

import io.github.kacper47.dategame.game.DateRange;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Public: anyone can see the leaderboard without logging in. */
@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public LeaderboardResponse leaderboard(@RequestParam DateRange range,
                                           @RequestParam(defaultValue = "ALL") LeaderboardPeriod period,
                                           @RequestParam(defaultValue = "20") @Min(1) @Max(100) int limit) {
        return leaderboardService.leaderboard(range, period, limit);
    }
}
