package utez.taskpilot.dto;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;

public record RoleResponse(Long id, RoleName name) {

    public static RoleResponse from(Role role) {
        return new RoleResponse(role.getId(), role.getName());
    }
}
