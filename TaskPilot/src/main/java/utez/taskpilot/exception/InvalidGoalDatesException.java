package utez.taskpilot.exception;

public class InvalidGoalDatesException extends RuntimeException {

    public InvalidGoalDatesException() {
        super("La fecha de inicio no puede ser posterior a la fecha de fin.");
    }
}
