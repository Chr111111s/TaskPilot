package utez.taskpilot.dto;

public record CategoryActivity(
        Long categoryId,
        String name,
        String color,
        long total,
        long completed
) {
}
