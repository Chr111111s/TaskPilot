package utez.taskpilot.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardResponse(
        LocalDate date,
        long totalToday,
        long completedToday,
        long pendingToday,
        long overdueToday,
        int dailyCompletionRate,
        long totalTasks,
        long completedTasks,
        long pendingTasks,
        long overdueTasks,
        List<TaskResponse> priorityTasks,
        List<GoalResponse> weeklyGoals,
        List<GoalResponse> monthlyGoals
) {
}
