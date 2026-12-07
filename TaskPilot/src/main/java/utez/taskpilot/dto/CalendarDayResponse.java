package utez.taskpilot.dto;

import java.time.LocalDate;
import java.util.List;

public record CalendarDayResponse(
        LocalDate date,
        int taskCount,
        List<TaskResponse> tasks
) {
}
