package io.github.kacper47.dategame.game;

/** @param next the next question, or null when the game has just finished */
public record AnswerOutcome(Question answered, Question next) {
}
