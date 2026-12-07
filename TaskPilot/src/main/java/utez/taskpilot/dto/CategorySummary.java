package utez.taskpilot.dto;

import utez.taskpilot.entity.Category;

public record CategorySummary(
        Long id,
        String name,
        String color,
        boolean global
) {

    public static CategorySummary from(Category category) {
        if (category == null) {
            return null;
        }

        return new CategorySummary(
                category.getId(),
                category.getName(),
                category.getColor(),
                category.isGlobal()
        );
    }
}
