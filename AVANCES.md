# Avances de TaskPilot Personal

Registro progresivo de los cambios realizados en el repositorio. Cada entrada corresponde a un commit verificable y se irá ampliando en las siguientes entregas.

## Resumen de commits

| # | Commit | Alcance | Estado |
|---|--------|---------|--------|
| 1 | `docs: agregar especificación del proyecto` | Documento funcional y técnico del proyecto | Completado |
| 2 | `feat: crear catálogo de roles` | Roles `USER`, `ADMIN` y `SUPERADMIN` en el backend | Completado |

## Flujo de ramas

- `main`: rama inicial del repositorio.
- `develop`: rama de integración creada a partir de `main`.
- `feature/roles`: rama de trabajo del catálogo de roles, creada a partir de `develop`.
- `test` y `prod`: se crearán al configurar los ambientes de despliegue.

## Commit 1 — Documentación base

- Se versiona `TaskPilot_Personal_Especificacion_Completa.md` en la raíz del repositorio.
- El documento reúne contexto, requisitos funcionales y no funcionales, arquitectura, API, DevOps y criterios de aceptación.
- No contiene credenciales ni secretos.

## Commit 2 — Catálogo de roles

### Objetivo

Establecer los tres roles base del sistema antes de implementar usuarios y autenticación:

- `USER`: usuario normal de la aplicación.
- `ADMIN`: administración operativa.
- `SUPERADMIN`: administración completa, incluyendo asignación de roles.

### Alcance de este commit

Este commit **solo** implementa el catálogo de roles. Todavía no existen:

- Entidad `User`.
- Registro ni inicio de sesión.
- Spring Security ni JWT.
- Endpoints de administración.

Separar estos aspectos mantiene el historial de commits progresivo y verificable.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/pom.xml` | Dependencias de MySQL, Flyway y H2 para pruebas |
| `TaskPilot/src/main/resources/application.properties` | Configuración de datasource, JPA y Flyway |
| `TaskPilot/src/test/resources/application.properties` | H2 en memoria en modo MySQL para pruebas |
| `TaskPilot/src/main/resources/db/migration/V1__create_roles_table.sql` | Creación de la tabla `roles` |
| `TaskPilot/src/main/resources/db/migration/V2__insert_default_roles.sql` | Inserción de los tres roles iniciales |
| `TaskPilot/src/main/java/utez/taskpilot/entity/RoleName.java` | Enum con los roles permitidos |
| `TaskPilot/src/main/java/utez/taskpilot/entity/Role.java` | Entidad JPA `Role` |
| `TaskPilot/src/main/java/utez/taskpilot/repository/RoleRepository.java` | Repositorio con búsqueda por nombre |
| `TaskPilot/src/test/java/utez/taskpilot/repository/RoleRepositoryTest.java` | Pruebas del catálogo de roles |

### Decisiones técnicas

- **Enum `RoleName`**: evita errores de escritura y limita los roles válidos a `USER`, `ADMIN` y `SUPERADMIN`.
- **Persistencia como texto**: el nombre del rol se guarda con `@Enumerated(EnumType.STRING)`, lo que mantiene la base de datos legible y estable.
- **Flyway**: el esquema y los datos iniciales se controlan con migraciones versionadas, en lugar de depender de `ddl-auto`.
- **Hibernate en modo `validate`**: la aplicación no modifica el esquema por sí sola; Flyway es la fuente de verdad.
- **H2 en pruebas**: las pruebas no dependen de un MySQL local. Se usa H2 con `MODE=MySQL` para mantener compatibilidad con el SQL de las migraciones.
- **Restricción de unicidad**: la columna `roles.name` es única, por lo que no se pueden duplicar roles.

### Estructura de la tabla `roles`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `BIGINT` | Clave primaria, autoincremental |
| `name` | `VARCHAR(20)` | Obligatorio, único |

### Roles iniciales

| Rol | Descripción |
|-----|-------------|
| `USER` | Usuario normal |
| `ADMIN` | Administración operativa |
| `SUPERADMIN` | Administración completa del sistema |

### Variables de entorno

La aplicación toma la conexión a MySQL de estas variables, con valores locales por defecto:

| Variable | Valor por defecto |
|----------|-------------------|
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_NAME` | `taskpilot` |
| `DB_USER` | `taskpilot_user` |
| `DB_PASSWORD` | Vacío |

No se deben versionar credenciales reales. En los ambientes de despliegue se configurarán mediante variables de entorno o Jenkins Credentials.

### Cómo ejecutar las pruebas

Desde la carpeta `TaskPilot`:

```powershell
$env:JAVA_HOME="C:\Users\ameri\.jdks\openjdk-25.0.2"
.\mvnw.cmd test
```

Las pruebas usan H2 en memoria, por lo que no requieren MySQL levantado.

### Cómo ejecutar la aplicación con MySQL

1. Crear la base de datos `taskpilot` y el usuario configurado en las variables de entorno.
2. Definir `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`.
3. Ejecutar:

```powershell
$env:JAVA_HOME="C:\Users\ameri\.jdks\openjdk-25.0.2"
.\mvnw.cmd spring-boot:run
```

Al arrancar, Flyway crea la tabla `roles` y registra los tres roles iniciales.

### Criterios de aceptación cubiertos

- Existen los roles `USER`, `ADMIN` y `SUPERADMIN` en la base de datos.
- El catálogo se crea mediante migraciones versionadas y reproducibles.
- No se pueden registrar roles duplicados.
- Las pruebas automatizadas validan el catálogo sin depender de MySQL.
- El esquema queda validado por Hibernate contra las migraciones.

### Siguientes pasos

1. Crear la entidad `User` con relación al rol.
2. Implementar registro e inicio de sesión con BCrypt.
3. Configurar Spring Security y JWT.
4. Agregar el usuario `SUPERADMIN` inicial de forma segura.
5. Implementar endpoints de perfil y administración de usuarios.
