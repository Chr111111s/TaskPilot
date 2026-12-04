package utez.taskpilot.dto;

import jakarta.validation.constraints.NotNull;

import utez.taskpilot.entity.RoleName;

public record AssignRoleRequest(
        @NotNull(message = "El rol es obligatorio.")
        RoleName role
) {
}
