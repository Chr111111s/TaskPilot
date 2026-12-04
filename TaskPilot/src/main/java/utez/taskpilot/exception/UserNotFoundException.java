package utez.taskpilot.exception;

public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException() {
        super("No se encontró el usuario solicitado.");
    }
}
