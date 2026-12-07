package utez.taskpilot.dto;

import java.time.LocalDate;
import java.util.List;

public record DailyReportResponse(
        LocalDate date,
        long scheduled,
        long completed,
        long pending,
        long overdue,
        int completionRate,
        List<GoalResponse> goals
) {
}
