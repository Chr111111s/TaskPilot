package utez.taskpilot.entity;

/**
 * Roles supported by TaskPilot. The values are persisted as strings in the
 * roles table, so their names must remain stable.
 */
public enum RoleName {
    USER,
    ADMIN,
    SUPERADMIN
}
