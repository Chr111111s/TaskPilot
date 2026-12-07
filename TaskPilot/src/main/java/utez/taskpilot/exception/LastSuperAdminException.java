package utez.taskpilot.exception;

public class LastSuperAdminException extends RuntimeException {

    public LastSuperAdminException() {
        super("No se puede deshabilitar ni quitar el rol al último SUPERADMIN activo.");
    }
}
