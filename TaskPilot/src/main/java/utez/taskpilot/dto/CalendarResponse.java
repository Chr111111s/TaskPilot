package utez.taskpilot.dto;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

public record CalendarResponse(
        YearMonth month,
        LocalDate from,
        LocalDate to,
        int taskCount,
        List<CalendarDayResponse> days
) {
}
