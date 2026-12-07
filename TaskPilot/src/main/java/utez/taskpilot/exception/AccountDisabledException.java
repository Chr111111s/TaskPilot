package utez.taskpilot.exception;

public class AccountDisabledException extends RuntimeException {

    public AccountDisabledException() {
        super("La cuenta está deshabilitada. Contacta a un administrador.");
    }
}
