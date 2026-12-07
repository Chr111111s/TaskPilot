package utez.taskpilot.exception;

public class InvalidDateRangeException extends RuntimeException {

    public InvalidDateRangeException() {
        super("La fecha inicial no puede ser posterior a la fecha final.");
    }
}
