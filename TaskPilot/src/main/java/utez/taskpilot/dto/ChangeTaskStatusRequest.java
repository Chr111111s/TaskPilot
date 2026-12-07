package utez.taskpilot.dto;

import jakarta.validation.constraints.NotNull;

import utez.taskpilot.entity.TaskStatus;

public record ChangeTaskStatusRequest(
        @NotNull(message = "El estado es obligatorio.")
        TaskStatus status
) {
}
