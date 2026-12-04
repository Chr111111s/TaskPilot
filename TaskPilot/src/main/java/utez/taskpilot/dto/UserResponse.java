package utez.taskpilot.dto;

import java.time.Instant;

import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.User;

public record UserResponse(
        Long id,
        String name,
        String email,
        RoleName role,
        boolean enabled,
        Instant createdAt
) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().getName(),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }
}
