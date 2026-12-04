package utez.taskpilot.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import utez.taskpilot.entity.GoalPeriod;

public record GoalRequest(
        @NotBlank(message = "El título es obligatorio.")
        @Size(min = 2, max = 150, message = "El título debe tener entre 2 y 150 caracteres.")
        String title,

        @Size(max = 1000, message = "La descripción no puede superar los 1000 caracteres.")
        String description,

        @NotNull(message = "El periodo es obligatorio.")
        GoalPeriod periodType,

        @NotNull(message = "La fecha de inicio es obligatoria.")
        LocalDate startDate,

        @NotNull(message = "La fecha de fin es obligatoria.")
        LocalDate endDate
) {

    public GoalRequest {
        title = title == null ? null : title.trim();
        description = description == null || description.isBlank() ? null : description.trim();
    }
}
