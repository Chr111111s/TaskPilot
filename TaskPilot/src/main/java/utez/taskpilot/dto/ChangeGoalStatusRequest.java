package utez.taskpilot.dto;

import jakarta.validation.constraints.NotNull;

import utez.taskpilot.entity.GoalStatus;

public record ChangeGoalStatusRequest(
        @NotNull(message = "El estado es obligatorio.")
        GoalStatus status
) {
}
