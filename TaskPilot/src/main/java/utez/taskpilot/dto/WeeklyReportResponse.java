package utez.taskpilot.dto;

import java.time.LocalDate;
import java.util.List;

public record WeeklyReportResponse(
        LocalDate startDate,
        LocalDate endDate,
        long completed,
        long pending,
        long overdue,
        int completionRate,
        List<DailyActivity> days,
        List<GoalResponse> goals
) {
}
