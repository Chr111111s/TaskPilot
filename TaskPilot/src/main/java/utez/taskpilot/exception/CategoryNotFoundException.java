package utez.taskpilot.exception;

public class CategoryNotFoundException extends RuntimeException {

    public CategoryNotFoundException() {
        super("No se encontró la categoría solicitada.");
    }
}
