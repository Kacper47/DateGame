package io.github.kacper47.dategame.game;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

class DateGeneratorTest {

    // fixed seed, so the test always draws the same dates
    private final DateGenerator generator = new DateGenerator(new Random(42));

    @Test
    void drawsDatesOnlyFromTheChosenRange() {
        for (DateRange range : DateRange.values()) {
            for (int i = 0; i < 5_000; i++) {
                LocalDate date = generator.randomDate(range);
                assertThat(date).isBetween(range.firstDay(), range.lastDay());
            }
        }
    }

    @Test
    void canDrawTheFirstAndTheLastYearOfTheRange() {
        List<Integer> years = generator.distinctDates(DateRange.RANGE_2000_2030, 3_000).stream()
                .map(LocalDate::getYear)
                .toList();

        assertThat(years).contains(2000, 2030);
    }

    @Test
    void drawsDistinctDatesForOneGame() {
        List<LocalDate> dates = generator.distinctDates(DateRange.RANGE_2000_2030, GameRules.QUESTION_COUNT);

        assertThat(dates).hasSize(GameRules.QUESTION_COUNT).doesNotHaveDuplicates();
    }
}
