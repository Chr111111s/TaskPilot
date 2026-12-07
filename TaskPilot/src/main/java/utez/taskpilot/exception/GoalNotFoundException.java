package utez.taskpilot.exception;

public class GoalNotFoundException extends RuntimeException {

    public GoalNotFoundException() {
        super("No se encontró la meta solicitada.");
    }
}
