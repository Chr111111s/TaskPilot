package utez.taskpilot.dto;

import java.time.Instant;

import utez.taskpilot.entity.Category;

public record CategoryResponse(
        Long id,
        String name,
        String description,
        String color,
        boolean active,
        boolean global,
        Instant createdAt
) {

    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getColor(),
                category.isActive(),
                category.isGlobal(),
                category.getCreatedAt()
        );
    }
}
