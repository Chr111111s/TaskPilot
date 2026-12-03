# Avances de TaskPilot Personal

Registro progresivo de los cambios realizados en el repositorio. Cada entrada corresponde a un commit verificable y se irá ampliando en las siguientes entregas.

## Resumen de commits

| # | Commit | Alcance | Estado |
|---|--------|---------|--------|
| 1 | `docs: agregar especificación del proyecto` | Documento funcional y técnico del proyecto | Completado |
| 2 | `feat: crear catálogo de roles` | Roles `USER`, `ADMIN` y `SUPERADMIN` en el backend | Completado |
| 3 | `chore: agregar MySQL local para desarrollo` | MySQL 8 en Docker para pruebas locales | Completado |
| 4 | `feat: exponer catálogo de roles en la API` | Endpoint `GET /api/v1/roles` y su prueba de integración | Completado |
| 5 | `feat: mostrar roles del sistema en el frontend` | Pantalla React con estados de carga, error y vacío | Completado |

## Flujo de ramas

- `main`: rama inicial del repositorio.
- `develop`: rama de integración creada a partir de `main`.
- `feature/roles`: rama de trabajo del catálogo de roles, creada a partir de `develop`.
- `feature/roles-frontend`: rama de la API y la pantalla de roles, creada a partir de `develop` después del merge del primer PR.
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

## Commit 3 — MySQL local para desarrollo

### Objetivo

Tener una base MySQL reproducible para probar la aplicación sin depender del servidor de EC2 ni de una instalación local manual.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `docker-compose.dev.yml` | Servicio MySQL 8.4 con base, usuario, volumen y healthcheck |
| `.gitignore` | Exclusión de `.env`, archivos del sistema e IDE |

### Decisiones técnicas

- **Solo para desarrollo**: este compose no reemplaza el despliegue final de EC2.
- **Credenciales locales**: los valores por defecto son exclusivamente para desarrollo y pueden cambiarse con variables de entorno.
- **Volumen persistente**: `taskpilot_mysql_dev` conserva los datos entre reinicios del contenedor.
- **Healthcheck**: permite saber cuándo MySQL está listo antes de arrancar el backend.
- **Sin secretos versionados**: `.env` y variantes quedan fuera de Git.

### Cómo levantar la base local

Desde la raíz del repositorio:

```powershell
docker compose -f docker-compose.dev.yml up -d
docker compose -f docker-compose.dev.yml ps
```

La base queda disponible en `localhost:3306` con:

| Variable | Valor local por defecto |
|----------|--------------------------|
| `DB_NAME` | `taskpilot` |
| `DB_USER` | `taskpilot_user` |
| `DB_PASSWORD` | `taskpilot_dev_password` |

Para detenerla sin borrar los datos:

```powershell
docker compose -f docker-compose.dev.yml down
```

Para eliminar también el volumen de desarrollo:

```powershell
docker compose -f docker-compose.dev.yml down -v
```

## Commit 4 — API del catálogo de roles

### Endpoint

```http
GET /api/v1/roles
```

Respuesta verificada contra MySQL local:

```json
[
  { "id": 1, "name": "USER" },
  { "id": 2, "name": "ADMIN" },
  { "id": 3, "name": "SUPERADMIN" }
]
```

### Archivos agregados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/src/main/java/utez/taskpilot/dto/RoleResponse.java` | DTO de salida con `id` y `name` |
| `TaskPilot/src/main/java/utez/taskpilot/service/RoleService.java` | Consulta y ordena los roles por jerarquía |
| `TaskPilot/src/main/java/utez/taskpilot/controller/RoleController.java` | Expone `GET /api/v1/roles` |
| `TaskPilot/src/test/java/utez/taskpilot/controller/RoleControllerTest.java` | Prueba de integración del endpoint |

### Decisiones técnicas

- **DTO en lugar de la entidad**: la API no expone directamente el modelo JPA.
- **Orden por jerarquía**: `USER`, `ADMIN`, `SUPERADMIN`, usando el orden del enum.
- **Endpoint público temporal**: todavía no existe autenticación; será protegido cuando se configure Spring Security.
- **Prueba con contexto completo**: `@SpringBootTest` garantiza que Flyway siembra los roles antes de consultar la API.

### Verificación

```powershell
$env:JAVA_HOME="C:\Users\ameri\.jdks\openjdk-25.0.2"
.\mvnw.cmd test
```

Resultado: **5 pruebas ejecutadas, 0 fallos, 0 errores**.

## Commit 5 — Pantalla de roles en el frontend

### Objetivo

Validar el flujo completo desde la interfaz: el navegador consulta la API, recibe los roles sembrados y los presenta como niveles de acceso.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilotFront/vite.config.ts` | Proxy de `/api` hacia `http://localhost:8080` |
| `TaskPilotFront/src/types/role.ts` | Tipos `Role` y `RoleName` |
| `TaskPilotFront/src/services/roles.ts` | Cliente `fetchRoles` con validación de respuesta |
| `TaskPilotFront/src/utils/roleDetails.ts` | Descripciones, etiquetas y alcance de cada rol |
| `TaskPilotFront/src/components/RoleCard.tsx` | Tarjeta de rol con medidor de alcance |
| `TaskPilotFront/src/pages/RolesPage.tsx` | Página con carga, error, vacío y datos en vivo |
| `TaskPilotFront/src/App.tsx` | Reemplazo de la demo de Vite por la página de roles |
| `TaskPilotFront/src/index.css` | Tokens de color, tipografía y base visual |
| `TaskPilotFront/src/App.css` | Layout, tarjetas, estados y responsive |
| `TaskPilotFront/index.html` | Idioma español, metadatos y título de TaskPilot |

### Dirección visual

La pantalla se plantea como un **panel de control de acceso**: una escalera de tres estaciones donde cada rol ocupa un nivel, con marcadores numéricos, medidores de alcance y una línea que conecta la jerarquía. La tipografía técnica y la paleta verde petróleo con acento ámbar refuerzan la idea de operación y control sin caer en un dashboard genérico.

### Estados de interfaz

- **Cargando**: esqueletos de las tarjetas y estado `CONECTANDO`.
- **Error**: mensaje con el estado HTTP, indicación de revisar el backend y botón `Reintentar`.
- **Vacío**: invitación a ejecutar las migraciones de Flyway.
- **Éxito**: roles en vivo, contador, estado de la API y botón `Actualizar`.

### Accesibilidad y responsive

- Estado de conexión anunciado con `aria-live`.
- Lista semántica de roles y encabezados jerárquicos.
- Foco visible en enlaces y botones.
- Animaciones desactivadas con `prefers-reduced-motion`.
- Layout de dos columnas en escritorio y una columna en pantallas pequeñas.

### Verificación

```powershell
cd TaskPilotFront
npm.cmd run lint
npm.cmd run build
```

Resultado: lint sin errores y build de producción correcto. También se revisó la pantalla con el backend y MySQL local en ejecución.

### Cómo probar el flujo completo

1. Levantar MySQL local:

```powershell
docker compose -f docker-compose.dev.yml up -d
```

2. Arrancar el backend desde `TaskPilot`:

```powershell
$env:JAVA_HOME="C:\Users\ameri\.jdks\openjdk-25.0.2"
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_NAME="taskpilot"
$env:DB_USER="taskpilot_user"
$env:DB_PASSWORD="taskpilot_dev_password"
.\mvnw.cmd spring-boot:run
```

3. Arrancar el frontend desde `TaskPilotFront`:

```powershell
npm.cmd run dev
```

4. Abrir `http://localhost:5173`.

> En PowerShell, si `npm` está bloqueado por la política de ejecución de scripts, usar `npm.cmd`.

## Estado actual y siguientes pasos

El catálogo de roles ya funciona de extremo a extremo: MySQL local, migraciones Flyway, endpoint REST y pantalla React. El endpoint sigue siendo público y de solo lectura porque la autenticación todavía no forma parte de esta entrega.

Siguiente secuencia recomendada:

1. Crear la entidad `User` con relación a `Role`.
2. Implementar registro e inicio de sesión con BCrypt.
3. Configurar Spring Security y JWT.
4. Proteger `/api/v1/roles` y agregar autorización por rol.
5. Crear el usuario `SUPERADMIN` inicial de forma segura.
6. Implementar perfil y administración de usuarios.
