package io.github.kacper47.dategame.game;

import java.time.LocalDate;

/** Year ranges of ranked games; each one has its own leaderboard. */
public enum DateRange {
    RANGE_2000_2030(2000, 2030),
    RANGE_1950_2050(1950, 2050);

    private final int firstYear;
    private final int lastYear;

    DateRange(int firstYear, int lastYear) {
        this.firstYear = firstYear;
        this.lastYear = lastYear;
    }

    public LocalDate firstDay() {
        return LocalDate.of(firstYear, 1, 1);
    }

    public LocalDate lastDay() {
        return LocalDate.of(lastYear, 12, 31);
    }
}
