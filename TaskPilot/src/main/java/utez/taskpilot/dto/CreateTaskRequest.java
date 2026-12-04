package utez.taskpilot.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import utez.taskpilot.entity.TaskPriority;

public record CreateTaskRequest(
        @NotBlank(message = "El título es obligatorio.")
        @Size(min = 2, max = 150, message = "El título debe tener entre 2 y 150 caracteres.")
        String title,

        @Size(max = 2000, message = "La descripción no puede superar los 2000 caracteres.")
        String description,

        LocalDate dueDate,

        TaskPriority priority,

        Long categoryId
) {

    public CreateTaskRequest {
        title = title == null ? null : title.trim();
        description = description == null || description.isBlank() ? null : description.trim();
    }
}
