package utez.taskpilot.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import utez.taskpilot.entity.Goal;
import utez.taskpilot.entity.GoalPeriod;
import utez.taskpilot.entity.GoalStatus;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskStatus;

public record GoalResponse(
        Long id,
        String title,
        String description,
        GoalPeriod periodType,
        LocalDate startDate,
        LocalDate endDate,
        GoalStatus status,
        Instant completedAt,
        int progress,
        int totalTasks,
        int completedTasks,
        boolean overdue,
        List<GoalTaskSummary> tasks,
        Instant createdAt,
        Instant updatedAt
) {

    public static GoalResponse from(Goal goal) {
        List<Task> tasks = goal.getTasks().stream()
                .sorted((left, right) -> {
                    if (left.getDueDate() == null && right.getDueDate() == null) {
                        return left.getTitle().compareToIgnoreCase(right.getTitle());
                    }

                    if (left.getDueDate() == null) {
                        return 1;
                    }

                    if (right.getDueDate() == null) {
                        return -1;
                    }

                    return left.getDueDate().compareTo(right.getDueDate());
                })
                .toList();

        int totalTasks = tasks.size();
        int completedTasks = (int) tasks.stream()
                .filter((task) -> task.getStatus() == TaskStatus.COMPLETED)
                .count();
        int progress = totalTasks == 0
                ? 0
                : (int) Math.round((completedTasks * 100.0) / totalTasks);
        boolean overdue = goal.getEndDate().isBefore(LocalDate.now())
                && goal.getStatus() != GoalStatus.COMPLETED
                && goal.getStatus() != GoalStatus.CANCELLED;

        return new GoalResponse(
                goal.getId(),
                goal.getTitle(),
                goal.getDescription(),
                goal.getPeriodType(),
                goal.getStartDate(),
                goal.getEndDate(),
                goal.getStatus(),
                goal.getCompletedAt(),
                progress,
                totalTasks,
                completedTasks,
                overdue,
                tasks.stream().map(GoalTaskSummary::from).toList(),
                goal.getCreatedAt(),
                goal.getUpdatedAt()
        );
    }
}
