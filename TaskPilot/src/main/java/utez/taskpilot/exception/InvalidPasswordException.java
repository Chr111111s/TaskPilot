package utez.taskpilot.exception;

public class InvalidPasswordException extends RuntimeException {

    public InvalidPasswordException() {
        super("La contraseña actual no es correcta.");
    }
}
