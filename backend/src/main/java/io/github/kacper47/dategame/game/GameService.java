package io.github.kacper47.dategame.game;

import io.github.kacper47.dategame.common.ApiException;
import io.github.kacper47.dategame.common.PageResponse;
import io.github.kacper47.dategame.game.GameApi.AnswerRequest;
import io.github.kacper47.dategame.game.GameApi.AnswerResponse;
import io.github.kacper47.dategame.game.GameApi.AnsweredQuestion;
import io.github.kacper47.dategame.game.GameApi.GameDetails;
import io.github.kacper47.dategame.game.GameApi.GameResult;
import io.github.kacper47.dategame.game.GameApi.GameSummary;
import io.github.kacper47.dategame.game.GameApi.QuestionView;
import io.github.kacper47.dategame.game.GameApi.StartGameResponse;
import io.github.kacper47.dategame.user.User;
import io.github.kacper47.dategame.user.UserRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GameService {

    private final GameRepository gameRepository;
    private final UserRepository userRepository;
    private final DateGenerator dateGenerator;
    private final Clock clock;

    public GameService(GameRepository gameRepository, UserRepository userRepository,
                       DateGenerator dateGenerator, Clock clock) {
        this.gameRepository = gameRepository;
        this.userRepository = userRepository;
        this.dateGenerator = dateGenerator;
        this.clock = clock;
    }

    /** Starting a new game abandons the previous unfinished one (it can no longer be answered). */
    @Transactional
    public StartGameResponse start(Long userId, DateRange range) {
        User user = userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("User not found"));
        Game game = Game.start(user, range, dateGenerator.distinctDates(range, GameRules.QUESTION_COUNT),
                clock.instant());
        gameRepository.save(game);
        return new StartGameResponse(game.getId(), range, GameRules.QUESTION_COUNT,
                QuestionView.from(game.currentQuestion().orElseThrow()));
    }

    @Transactional
    public AnswerResponse answer(Long userId, UUID gameId, AnswerRequest request) {
        Game game = gameRepository.findByIdForUpdate(gameId).orElseThrow(GameService::gameNotFound);
        requireOwner(game, userId);
        if (!game.isFinished() && isReplaced(game, userId)) {
            throw new GameRuleException("Game was abandoned: a newer game has been started");
        }

        AnswerOutcome outcome = game.answer(request.position(), request.day(), clock.instant());
        Question answered = outcome.answered();
        return new AnswerResponse(answered.isCorrect(), answered.getCorrectDay(), answered.getAnswerTimeMs(),
                QuestionView.from(outcome.next()), game.isFinished(), GameResult.from(game));
    }

    @Transactional(readOnly = true)
    public GameDetails details(Long userId, UUID gameId) {
        Game game = gameRepository.findById(gameId).orElseThrow(GameService::gameNotFound);
        requireOwner(game, userId);
        GameStatus status = game.status(clock.instant(), isReplaced(game, userId));
        QuestionView current = status == GameStatus.IN_PROGRESS
                ? QuestionView.from(game.currentQuestion().orElse(null))
                : null;
        return new GameDetails(game.getId(), game.getDateRange(), status, game.getQuestions().size(),
                game.getStartedAt(),
                game.getFinishedAt(), GameResult.from(game),
                game.getQuestions().stream().filter(Question::isAnswered).map(AnsweredQuestion::from).toList(),
                current);
    }

    @Transactional(readOnly = true)
    public PageResponse<GameSummary> history(Long userId, int page, int size) {
        Optional<UUID> latestId = gameRepository.findLatestGameId(userId);
        Instant now = clock.instant();
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "startedAt"));
        return PageResponse.of(gameRepository.findByUserId(userId, pageRequest), game -> new GameSummary(
                game.getId(), game.getDateRange(),
                game.status(now, !latestId.map(game.getId()::equals).orElse(false)),
                game.getStartedAt(), game.getFinishedAt(), game.getCorrectCount(), game.getFinalTimeMs()));
    }

    private boolean isReplaced(Game game, Long userId) {
        return gameRepository.findLatestGameId(userId).map(id -> !id.equals(game.getId())).orElse(false);
    }

    private static void requireOwner(Game game, Long userId) {
        if (!game.isOwnedBy(userId)) {
            throw ApiException.forbidden("This game belongs to another player");
        }
    }

    private static ApiException gameNotFound() {
        return ApiException.notFound("Game not found");
    }
}
