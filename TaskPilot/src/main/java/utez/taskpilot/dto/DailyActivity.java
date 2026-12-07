package utez.taskpilot.dto;

import java.time.LocalDate;

public record DailyActivity(
        LocalDate date,
        long created,
        long completed,
        long due
) {
}
