package utez.taskpilot.dto;

import jakarta.validation.constraints.NotNull;

public record UpdateUserStatusRequest(
        @NotNull(message = "El estado es obligatorio.")
        Boolean enabled
) {
}
