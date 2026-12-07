package utez.taskpilot.dto;

import java.time.LocalDate;

import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.TaskStatus;

public record GoalTaskSummary(
        Long id,
        String title,
        TaskStatus status,
        TaskPriority priority,
        LocalDate dueDate
) {

    public static GoalTaskSummary from(Task task) {
        return new GoalTaskSummary(
                task.getId(),
                task.getTitle(),
                task.getStatus(),
                task.getPriority(),
                task.getDueDate()
        );
    }
}
