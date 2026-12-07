package utez.taskpilot.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import utez.taskpilot.entity.TaskPriority;

public record UpdateTaskRequest(
        @NotBlank(message = "El título es obligatorio.")
        @Size(min = 2, max = 150, message = "El título debe tener entre 2 y 150 caracteres.")
        String title,

        @Size(max = 2000, message = "La descripción no puede superar los 2000 caracteres.")
        String description,

        LocalDate dueDate,

        @NotNull(message = "La prioridad es obligatoria.")
        TaskPriority priority,

        Long categoryId
) {

    public UpdateTaskRequest {
        title = title == null ? null : title.trim();
        description = description == null || description.isBlank() ? null : description.trim();
    }
}
