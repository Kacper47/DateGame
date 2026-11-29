package io.github.kacper47.dategame.game;

import io.github.kacper47.dategame.auth.CurrentUser;
import io.github.kacper47.dategame.common.PageResponse;
import io.github.kacper47.dategame.game.GameApi.GameSummary;
import io.github.kacper47.dategame.game.GameApi.PlayerStats;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The logged-in player's own history and statistics. */
@RestController
@RequestMapping("/api/me")
public class PlayerGamesController {

    private final GameService gameService;
    private final PlayerStatsRepository statsRepository;

    public PlayerGamesController(GameService gameService, PlayerStatsRepository statsRepository) {
        this.gameService = gameService;
        this.statsRepository = statsRepository;
    }

    @GetMapping("/games")
    public PageResponse<GameSummary> games(@AuthenticationPrincipal Jwt jwt,
                                           @RequestParam(defaultValue = "0") @Min(0) int page,
                                           @RequestParam(defaultValue = "20") @Min(1) @Max(50) int size) {
        return gameService.history(CurrentUser.id(jwt), page, size);
    }

    @GetMapping("/stats")
    public PlayerStats stats(@AuthenticationPrincipal Jwt jwt) {
        return statsRepository.statsFor(CurrentUser.id(jwt));
    }
}
