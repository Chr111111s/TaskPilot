package utez.taskpilot.exception;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException() {
        super("No se encontró la tarea solicitada.");
    }
}
