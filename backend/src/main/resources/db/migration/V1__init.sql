CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username      VARCHAR(20)  NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Usernames keep their case for display, but "Kacper" and "kacper" cannot both exist.
CREATE UNIQUE INDEX ux_users_username_lower ON users (lower(username));

CREATE TABLE games (
    id            UUID PRIMARY KEY,
    user_id       BIGINT      NOT NULL REFERENCES users (id),
    date_range    VARCHAR(20) NOT NULL,
    started_at    TIMESTAMPTZ NOT NULL,
    finished_at   TIMESTAMPTZ,
    duration_ms   INTEGER,
    correct_count INTEGER,
    final_time_ms INTEGER
);

CREATE INDEX ix_games_user_started ON games (user_id, started_at DESC);
CREATE INDEX ix_games_leaderboard ON games (date_range, final_time_ms) WHERE finished_at IS NOT NULL;

CREATE TABLE questions (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    game_id        UUID    NOT NULL REFERENCES games (id) ON DELETE CASCADE,
    position       INTEGER NOT NULL,
    question_date  DATE    NOT NULL,
    correct_day    INTEGER NOT NULL CHECK (correct_day BETWEEN 1 AND 7), -- 1 = Monday ... 7 = Sunday
    answer_day     INTEGER CHECK (answer_day BETWEEN 1 AND 7),
    answer_time_ms INTEGER,
    UNIQUE (game_id, position)
);
