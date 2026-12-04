package utez.taskpilot.exception;

public class UnauthorizedException extends RuntimeException {

    public UnauthorizedException() {
        super("La sesión no es válida. Inicia sesión nuevamente.");
    }
}
