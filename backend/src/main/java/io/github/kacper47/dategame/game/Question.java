package io.github.kacper47.dategame.game;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_id", nullable = false)
    private Game game;

    @Column(nullable = false)
    private int position;

    @Column(name = "question_date", nullable = false)
    private LocalDate questionDate;

    /** 1 = Monday ... 7 = Sunday, the same numbering as java.time.DayOfWeek. */
    @Column(name = "correct_day", nullable = false)
    private int correctDay;

    @Column(name = "answer_day")
    private Integer answerDay;

    @Column(name = "answer_time_ms")
    private Integer answerTimeMs;

    protected Question() {
        // for JPA
    }

    Question(Game game, int position, LocalDate questionDate) {
        this.game = game;
        this.position = position;
        this.questionDate = questionDate;
        this.correctDay = questionDate.getDayOfWeek().getValue();
    }

    void recordAnswer(int day, int timeMs) {
        this.answerDay = day;
        this.answerTimeMs = timeMs;
    }

    public boolean isAnswered() {
        return answerDay != null;
    }

    public boolean isCorrect() {
        return isAnswered() && answerDay == correctDay;
    }

    public int getPosition() {
        return position;
    }

    public LocalDate getQuestionDate() {
        return questionDate;
    }

    public int getCorrectDay() {
        return correctDay;
    }

    public Integer getAnswerDay() {
        return answerDay;
    }

    public Integer getAnswerTimeMs() {
        return answerTimeMs;
    }
}
