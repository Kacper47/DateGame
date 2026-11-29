package io.github.kacper47.dategame.game;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.random.RandomGenerator;
import org.springframework.stereotype.Component;

@Component
public class DateGenerator {

    private final RandomGenerator random;

    public DateGenerator(RandomGenerator random) {
        this.random = random;
    }

    /** Every day in the range has the same chance (drawing year, month and day separately would not). */
    public LocalDate randomDate(DateRange range) {
        long first = range.firstDay().toEpochDay();
        long last = range.lastDay().toEpochDay();
        return LocalDate.ofEpochDay(random.nextLong(first, last + 1));
    }

    /** Dates for one game, without repeats. */
    public List<LocalDate> distinctDates(DateRange range, int count) {
        Set<LocalDate> dates = new LinkedHashSet<>();
        while (dates.size() < count) {
            dates.add(randomDate(range));
        }
        return new ArrayList<>(dates);
    }
}
