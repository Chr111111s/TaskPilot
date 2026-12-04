package utez.taskpilot.dto;

import java.time.LocalDate;
import java.util.List;

public record MonthlyReportResponse(
        LocalDate startDate,
        LocalDate endDate,
        long created,
        long completed,
        long pending,
        long overdue,
        int completionRate,
        List<DailyActivity> days,
        List<CategoryActivity> categories,
        List<GoalResponse> goals
) {
}
