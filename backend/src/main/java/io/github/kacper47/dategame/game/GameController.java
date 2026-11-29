package io.github.kacper47.dategame.game;

import io.github.kacper47.dategame.auth.CurrentUser;
import io.github.kacper47.dategame.game.GameApi.AnswerRequest;
import io.github.kacper47.dategame.game.GameApi.AnswerResponse;
import io.github.kacper47.dategame.game.GameApi.GameDetails;
import io.github.kacper47.dategame.game.GameApi.StartGameRequest;
import io.github.kacper47.dategame.game.GameApi.StartGameResponse;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/games")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StartGameResponse start(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody StartGameRequest request) {
        return gameService.start(CurrentUser.id(jwt), request.range());
    }

    @PostMapping("/{gameId}/answers")
    public AnswerResponse answer(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID gameId,
                                 @Valid @RequestBody AnswerRequest request) {
        return gameService.answer(CurrentUser.id(jwt), gameId, request);
    }

    @GetMapping("/{gameId}")
    public GameDetails details(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID gameId) {
        return gameService.details(CurrentUser.id(jwt), gameId);
    }
}
