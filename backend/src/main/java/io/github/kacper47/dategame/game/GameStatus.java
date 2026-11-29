package io.github.kacper47.dategame.game;

/** Not stored in the database: it follows from finished_at, the start time and newer games. */
public enum GameStatus {
    IN_PROGRESS,
    FINISHED,
    ABANDONED
}
