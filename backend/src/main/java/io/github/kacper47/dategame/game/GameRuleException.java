package io.github.kacper47.dategame.game;

/** A move that the game rules do not allow (answered as HTTP 409 Conflict). */
public class GameRuleException extends RuntimeException {

    public GameRuleException(String message) {
        super(message);
    }
}
