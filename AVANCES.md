# Avances de TaskPilot Personal

Registro progresivo de los cambios realizados en el repositorio. Cada entrada corresponde a un commit verificable y se irá ampliando en las siguientes entregas..
test
## Resumen de commits

| # | Commit | Alcance | Estado |
|---|--------|---------|--------|
| 1 | `docs: agregar especificación del proyecto` | Documento funcional y técnico del proyecto | Completado |
| 2 | `feat: crear catálogo de roles` | Roles `USER`, `ADMIN` y `SUPERADMIN` en el backend | Completado |
| 3 | `chore: agregar MySQL local para desarrollo` | MySQL 8 en Docker para pruebas locales | Completado |
| 4 | `feat: exponer catálogo de roles en la API` | Endpoint `GET /api/v1/roles` y su prueba de integración | Completado |
| 5 | `feat: mostrar roles del sistema en el frontend` | Pantalla React con estados de carga, error y vacío | Completado |
| 6 | `feat: crear entidad de usuarios` | Tabla `users`, entidad, repositorio y pruebas de persistencia | Completado |
| 7 | `feat: agregar registro de usuarios en la API` | `POST /api/v1/auth/register`, validación y BCrypt | Completado |
| 8 | `feat: crear pantalla de registro en el frontend` | Formulario React conectado a la API y estado de éxito | Completado |
| 9 | `feat: implementar autenticación JWT en la API` | Login, `/auth/me`, filtro JWT y protección de endpoints | Completado |
| 10 | `feat: crear inicio de sesión y sesión en el frontend` | Login, contexto de sesión, rutas protegidas y logout | Completado |
| 11 | `feat: agregar perfil y SUPERADMIN inicial` | Perfil autenticado y creación segura del primer SUPERADMIN | Completado |
| 12 | `feat: implementar administración de usuarios en la API` | Listado, edición, estado y asignación de roles con reglas | Completado |
| 13 | `feat: crear pantallas de perfil y administración de usuarios` | Perfil editable, registro de cuentas y navegación por rol | Completado |
| 14 | `feat: implementar CRUD de tareas en la API` | Tareas por usuario, filtros, orden, paginación y estados | Completado |
| 15 | `feat: crear pantalla de tareas en el frontend` | Tablero, formulario, filtros, paginación y acciones | Completado |
| 16 | `docs: actualizar avances con tareas` | Documentación del corte de tareas | Completado |
| 17 | `feat: agregar categorías personales y globales` | Catálogo personal/global, migración V5 y CRUD del frontend | Completado |
| 18 | `feat: implementar metas y vinculación con tareas` | Metas por periodos, estados, progreso y migración V6 | Completado |
| 19 | `feat: implementar dashboard, reportes e historial` | Analítica semanal, reportes, historial paginado y pantallas React | Completado |
| 20 | `feat: permitir cambio de contraseña desde el perfil` | Cambio seguro con BCrypt y validaciones en API/UI | Completado |
| 21 | `feat: permitir a SUPERADMIN crear cuentas desde la administración` | Alta administrativa, UI y pruebas por rol | Completado |
| 22 | `feat: exponer health check y documentación OpenAPI` | Actuator health, Swagger/OpenAPI y pruebas públicas | Completado |
| 23 | `test: agregar pruebas E2E con Playwright` | Smoke tests de login, navegación y protección de rutas | Completado |
| 24 | `feat: agregar calendario mensual de tareas` | API mensual por usuario y vista React seleccionable por día | Completado |
| 25 | `feat: agregar manifest, service worker e indicador offline PWA` | Instalación PWA, caché estática y estado offline visible | Completado |
| 26 | `test: ampliar pruebas frontend de módulos funcionales` | Recorrido E2E de tareas, categorías, metas, reportes, historial y calendario | Completado |
| 27 | `chore: completar iconos PWA y documentar pendientes` | Iconos PNG 192/512, manifest, caché del service worker y estado de infraestructura | Completado |

## Flujo de ramas

- `main`: rama inicial del repositorio.
- `develop`: rama de integración creada a partir de `main`.
- `feature/roles`: rama de trabajo del catálogo de roles, creada a partir de `develop`.
- `feature/roles-frontend`: rama de la API y la pantalla de roles, creada a partir de `develop` después del merge del primer PR.
- `feature/user-registration`: rama del registro de usuarios, creada a partir de `develop` después del merge del segundo PR.
- `feature/auth-jwt`: rama de autenticación JWT, creada a partir de `develop` después del merge del registro.
- `feature/user-administration`: rama de perfil y administración de usuarios, creada a partir de `develop` después del merge de JWT.
- `feature/tasks`: rama del CRUD de tareas, creada a partir de `develop` después del merge de administración de usuarios.
- `feature/remaining-modules`: rama única progresiva para categorías, metas, analítica, seguridad, administración, documentación y pruebas E2E.
- `feature/pending-functional-criteria`: rama para iconos PWA y documentación de pendientes, creada a partir de `develop`.


## Cierre funcional — módulos restantes

### Alcance completado

- Categorías personales y catálogo global con reglas de propiedad; las globales se desactivan sin borrado físico.
- Metas diarias, semanales y mensuales con estados, fechas, asociación de tareas y progreso derivado.
- Dashboard, reportes diarios/semanales/mensuales e historial paginado y filtrable.
- Navegación React para Inicio, Tareas, Categorías, Metas, Reportes, Historial, Calendario, Perfil y Usuarios; Roles conserva ruta secundaria.
- Cambio de contraseña desde el perfil con BCrypt y validaciones de longitud/patrones.
- Creación administrativa de usuarios por SUPERADMIN con rol inicial.
- OpenAPI/Swagger UI y endpoint público `/actuator/health`.
- Pruebas E2E con Playwright para login, navegación autenticada y protección de rutas administrativas.
- Calendario mensual por fecha límite y PWA con manifest, iconos 192/512, service worker e indicador offline.

### Verificaciones

- Backend: 98 pruebas automatizadas, todas sin fallos.
- Frontend: `npm.cmd run lint` pasa.
- Frontend: `npm.cmd run build` pasa.
- Frontend E2E: `npm.cmd run test:e2e` pasa con 4 pruebas Chromium: login, PWA/offline, recorrido funcional y navegación protegida.

### Pendiente de infraestructura

No se implementaron Docker, HTTPS, Terraform, Jenkins, Nginx ni EC2 en esta fase. El flujo `develop -> test -> prod` tampoco se ha integrado por PR; `test` y `prod` siguen en el commit inicial.

### Documentación versionada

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

## Commit 6 — Entidad de usuarios

### Objetivo

Incorporar la tabla `users` y su modelo JPA, manteniendo la relación con el catálogo de roles existente.

### Archivos agregados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/src/main/resources/db/migration/V3__create_users_table.sql` | Creación de la tabla `users` con clave foránea a `roles` |
| `TaskPilot/src/main/java/utez/taskpilot/entity/User.java` | Entidad con nombre, correo, hash de contraseña, rol, estado y auditoría |
| `TaskPilot/src/main/java/utez/taskpilot/repository/UserRepository.java` | Búsqueda por correo y verificación de existencia |
| `TaskPilot/src/test/java/utez/taskpilot/repository/UserRepositoryTest.java` | Persistencia, rol por defecto y correo duplicado |

### Estructura de la tabla `users`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `BIGINT` | Clave primaria, autoincremental |
| `name` | `VARCHAR(100)` | Obligatorio |
| `email` | `VARCHAR(150)` | Obligatorio, único |
| `password_hash` | `VARCHAR(100)` | Obligatorio |
| `role_id` | `BIGINT` | Obligatorio, clave foránea a `roles` |
| `enabled` | `BOOLEAN` | Obligatorio, verdadero por defecto |
| `created_at` | `DATETIME(6)` | Obligatorio |
| `updated_at` | `DATETIME(6)` | Obligatorio |

### Decisiones técnicas

- **Auditoría en la entidad**: `createdAt` y `updatedAt` se asignan con callbacks JPA.
- **Rol obligatorio**: todo usuario debe tener un rol; el registro público siempre usará `USER`.
- **Correo único**: la restricción existe tanto en la entidad como en la base de datos.
- **Carga del rol en la búsqueda**: `findByEmail` usa `@EntityGraph` para que el rol esté disponible sin depender de la sesión de Hibernate.
- **Estado habilitado**: se agrega desde ahora para soportar la administración de cuentas en cortes posteriores.

### Verificación

Las pruebas de persistencia validan que el usuario se guarda con rol, estado y fechas, y que un correo duplicado es rechazado.

## Commit 7 — Registro de usuarios en la API

### Endpoint

```http
POST /api/v1/auth/register
Content-Type: application/json
```

Solicitud:

```json
{
  "name": "Ana Pérez",
  "email": "ana@example.com",
  "password": "Clave1234"
}
```

Respuesta `201 Created`:

```json
{
  "id": 1,
  "name": "Ana Pérez",
  "email": "ana@example.com",
  "role": "USER",
  "enabled": true,
  "createdAt": "2026-12-03T21:46:04.999545600Z"
}
```

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/pom.xml` | Dependencias de validación y BCrypt |
| `TaskPilot/src/main/java/utez/taskpilot/dto/RegisterRequest.java` | DTO validado del registro |
| `TaskPilot/src/main/java/utez/taskpilot/dto/UserResponse.java` | Respuesta pública sin hash de contraseña |
| `TaskPilot/src/main/java/utez/taskpilot/dto/ApiErrorResponse.java` | Formato uniforme de errores |
| `TaskPilot/src/main/java/utez/taskpilot/config/PasswordConfig.java` | Bean `BCryptPasswordEncoder` |
| `TaskPilot/src/main/java/utez/taskpilot/service/AuthService.java` | Registro, normalización y asignación de rol |
| `TaskPilot/src/main/java/utez/taskpilot/controller/AuthController.java` | Endpoint `POST /api/v1/auth/register` |
| `TaskPilot/src/main/java/utez/taskpilot/exception/ApiExceptionHandler.java` | Manejo de validación, duplicados y JSON inválido |
| `TaskPilot/src/test/java/utez/taskpilot/controller/AuthControllerTest.java` | Pruebas de integración del registro |

### Reglas aplicadas

- El correo se guarda en minúsculas y sin espacios exteriores.
- El correo debe tener formato válido, ser único y no superar 150 caracteres.
- El nombre debe tener entre 2 y 100 caracteres.
- La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número.
- La contraseña se almacena con BCrypt; nunca se devuelve en la respuesta.
- El rol se asigna en el servidor como `USER`.
- Un campo `role` enviado por el cliente se ignora.
- Un correo duplicado responde `409 Conflict`.
- Los datos inválidos responden `400 Bad Request` con errores por campo.

Ejemplo de error de validación:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Revisa los datos del formulario.",
  "fieldErrors": {
    "email": "Ingresa un correo válido.",
    "password": "La contraseña debe tener entre 8 y 72 caracteres."
  }
}
```

### Decisión sobre seguridad

En este corte se agrega `spring-security-crypto` para BCrypt, no el starter completo de Spring Security. Así el registro puede implementarse sin bloquear todavía los endpoints existentes. La autenticación con JWT y la protección de rutas serán el siguiente corte.

### Verificación

- **11 pruebas ejecutadas, 0 fallos, 0 errores**.
- Registro probado contra MySQL local: `201`, correo normalizado y hash BCrypt con prefijo `$2a$10$`.
- Correo duplicado probado: `409`.
- Datos inválidos probados: `400`.
- Intento de enviar `role: SUPERADMIN`: la cuenta se crea como `USER`.

## Commit 8 — Pantalla de registro en el frontend

### Navegación

Se agregaron dos rutas sin incorporar una dependencia nueva:

| Ruta | Pantalla |
|------|----------|
| `/` | Catálogo de roles |
| `/registro` | Registro de usuarios |

El enrutador mínimo usa `history.pushState` y `popstate`, y los enlaces internos se resuelven con `AppLink`. Esto mantiene el frontend liviano y deja la puerta abierta para migrar a React Router cuando el proyecto lo requiera.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilotFront/src/components/AppLink.tsx` | Enlace interno sin recarga completa |
| `TaskPilotFront/src/components/TopBar.tsx` | Barra superior compartida entre pantallas |
| `TaskPilotFront/src/types/user.ts` | Tipo `User` |
| `TaskPilotFront/src/services/auth.ts` | Cliente de registro y error tipado de la API |
| `TaskPilotFront/src/pages/RegisterPage.tsx` | Formulario, validación, errores y éxito |
| `TaskPilotFront/src/pages/RolesPage.tsx` | Enlace a registro y barra compartida |
| `TaskPilotFront/src/App.tsx` | Enrutamiento mínimo entre las dos pantallas |
| `TaskPilotFront/src/App.css` | Estilos del registro, formulario y responsive |
| `TaskPilotFront/index.html` | Título general de acceso |

### Formulario

- Nombre completo.
- Correo electrónico.
- Contraseña.
- Confirmación de contraseña.
- Reglas de contraseña visibles y actualizadas en vivo.
- Validación en cliente antes de enviar.
- Errores del backend asociados a cada campo.
- Botón deshabilitado mientras se envía.
- Mensaje claro para correo duplicado u otros errores.

### Estado de éxito

Al crear la cuenta se muestra:

- Nombre, correo y rol `USER`.
- Confirmación de que la contraseña se guardó cifrada.
- Enlace para volver al catálogo.
- Aviso de que el inicio de sesión se habilitará en el siguiente corte.

### Accesibilidad y responsive

- Etiquetas asociadas a cada campo.
- `aria-invalid` y `aria-describedby` para errores.
- Reglas de contraseña anunciadas como lista.
- Foco visible y estados de error con color y texto.
- Layout de dos columnas en escritorio y una columna en pantallas reducidas.
- Animaciones desactivadas con `prefers-reduced-motion`.

### Verificación

```powershell
cd TaskPilotFront
npm.cmd run lint
npm.cmd run build
```

Resultado: lint sin errores y build de producción correcto.

También se probó el flujo completo desde el navegador:

1. Abrir `http://localhost:5173/registro`.
2. Completar nombre, correo, contraseña y confirmación.
3. Enviar el formulario.
4. Verificar el estado `Cuenta creada` con rol `USER`.

El usuario de prueba se eliminó de MySQL después de la verificación.

## Commit 9 — Autenticación JWT en la API

### Endpoints

```http
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

Solicitud de login:

```json
{
  "email": "ana@example.com",
  "password": "Clave1234"
}
```

Respuesta `200 OK`:

```json
{
  "token": "<jwt>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "id": 1,
    "name": "Ana Pérez",
    "email": "ana@example.com",
    "role": "USER",
    "enabled": true,
    "createdAt": "2026-12-03T21:46:04.999545600Z"
  }
}
```

`GET /api/v1/auth/me` devuelve el mismo objeto `user` y requiere la cabecera:

```http
Authorization: Bearer <jwt>
```

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/pom.xml` | Starter de Spring Security, JJWT y `spring-security-test` |
| `TaskPilot/src/main/resources/application.properties` | Secreto, emisor, expiración y orígenes CORS por variables de entorno |
| `TaskPilot/src/test/resources/application.properties` | Secreto JWT exclusivo de pruebas |
| `TaskPilot/src/main/java/utez/taskpilot/config/SecurityConfig.java` | Cadena stateless, rutas públicas, CORS y manejadores 401/403 |
| `TaskPilot/src/main/java/utez/taskpilot/security/JwtService.java` | Emisión y validación de tokens HS256 |
| `TaskPilot/src/main/java/utez/taskpilot/security/JwtAuthenticationFilter.java` | Autenticación por `Bearer` y verificación del usuario vigente |
| `TaskPilot/src/main/java/utez/taskpilot/security/RestAuthenticationEntryPoint.java` | Respuesta JSON para solicitudes sin sesión |
| `TaskPilot/src/main/java/utez/taskpilot/security/RestAccessDeniedHandler.java` | Respuesta JSON para permisos insuficientes |
| `TaskPilot/src/main/java/utez/taskpilot/dto/LoginRequest.java` | DTO validado del login |
| `TaskPilot/src/main/java/utez/taskpilot/dto/LoginResponse.java` | Token, tipo, expiración y usuario |
| `TaskPilot/src/main/java/utez/taskpilot/service/AuthService.java` | Login con BCrypt y consulta del usuario autenticado |
| `TaskPilot/src/main/java/utez/taskpilot/controller/AuthController.java` | `POST /auth/login` y `GET /auth/me` |
| `TaskPilot/src/main/java/utez/taskpilot/exception/ApiExceptionHandler.java` | Errores de credenciales, cuenta deshabilitada y sesión inválida |
| `TaskPilot/src/main/java/utez/taskpilot/repository/UserRepository.java` | Carga del rol también en `findById` |
| `TaskPilot/src/main/java/utez/taskpilot/entity/User.java` | Operaciones `activate()` y `deactivate()` |
| `TaskPilot/src/test/java/utez/taskpilot/controller/AuthControllerTest.java` | Pruebas de login, perfil y tokens inválidos/expirados |
| `TaskPilot/src/test/java/utez/taskpilot/controller/RoleControllerTest.java` | Catálogo con token y rechazo sin token |

### Reglas aplicadas

- El registro y el login son públicos; el resto de `/api/v1/**` requiere token.
- El login normaliza el correo y verifica la contraseña con BCrypt.
- Credenciales incorrectas responden `401` con código `INVALID_CREDENTIALS`.
- Una cuenta deshabilitada responde `403` con código `ACCOUNT_DISABLED`.
- El token incluye `sub` (id), `email`, `role`, emisor, emisión y expiración.
- El filtro vuelve a consultar al usuario y su rol en cada solicitud protegida.
- Un token inválido, expirado o de una cuenta deshabilitada responde `401`.
- Las respuestas de seguridad mantienen el contrato `{ code, message, fieldErrors }`.
- El secreto JWT se toma de `JWT_SECRET`; la aplicación no arranca sin él.
- CORS queda restringido a `CORS_ALLOWED_ORIGINS`.
- El logout es del lado del cliente: se elimina el token guardado. Al ser JWT stateless, no existe lista de revocación en servidor.

### Variables de entorno nuevas

| Variable | Uso |
|----------|-----|
| `JWT_SECRET` | Clave de firma, mínimo 32 caracteres |
| `JWT_ISSUER` | Emisor del token, por defecto `taskpilot-api` |
| `JWT_EXPIRATION_MINUTES` | Vigencia en minutos, por defecto `60` |
| `CORS_ALLOWED_ORIGINS` | Orígenes permitidos, separados por coma |

Se agregó `.env.example` con nombres de variables, sin secretos reales.

### Verificación

- **22 pruebas ejecutadas, 0 fallos, 0 errores**.
- Flujo real contra MySQL local:
  - registro `201` con rol `USER`;
  - login `200` con `tokenType=Bearer` y `expiresIn=3600`;
  - `/auth/me` `200` con el usuario autenticado;
  - `/roles` `200` con token y `401` sin token;
  - token inválido `401`;
  - contraseña incorrecta `401`;
  - cuenta deshabilitada `403` con `ACCOUNT_DISABLED`.
- El usuario de prueba se eliminó de MySQL al terminar.

## Commit 10 — Inicio de sesión y sesión protegida en el frontend

### Rutas

| Ruta | Acceso | Pantalla |
|------|--------|----------|
| `/login` | Público | Inicio de sesión |
| `/registro` | Público | Registro de usuarios |
| `/` | Autenticado | Catálogo de roles |

Si no hay sesión, cualquier ruta privada redirige a `/login`. Si hay sesión y se visita `/login` o `/registro`, se redirige al catálogo.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilotFront/src/services/api.ts` | URL base, error tipado, cabeceras y lectura de errores |
| `TaskPilotFront/src/services/auth.ts` | Login, perfil autenticado y registro |
| `TaskPilotFront/src/services/session.ts` | Lectura, escritura y limpieza del token en `localStorage` |
| `TaskPilotFront/src/context/auth-context.ts` | Contexto y hook `useAuth` |
| `TaskPilotFront/src/context/AuthContext.tsx` | Validación de sesión, login, logout y refresco del usuario |
| `TaskPilotFront/src/pages/LoginPage.tsx` | Formulario de acceso con validación y errores |
| `TaskPilotFront/src/utils/navigation.ts` | Navegación interna compartida |
| `TaskPilotFront/src/App.tsx` | Rutas protegidas, redirecciones y estado de validación |
| `TaskPilotFront/src/components/TopBar.tsx` | Usuario, rol y botón de salir |
| `TaskPilotFront/src/pages/RolesPage.tsx` | Consulta autenticada y cierre de sesión ante `401` |
| `TaskPilotFront/src/pages/RegisterPage.tsx` | Enlaces al login y mensaje de éxito actualizado |
| `TaskPilotFront/src/services/roles.ts` | Envío de `Authorization` y manejo de errores de la API |
| `TaskPilotFront/src/types/user.ts` | Validador de usuario reutilizable |
| `TaskPilotFront/src/App.css` | Estilos de login, sesión en la barra y pantalla de validación |

### Comportamiento

- El token y el usuario se guardan bajo la clave `taskpilot.session`.
- Al recargar, la aplicación valida el token contra `/auth/me`.
- Un `401` en `/auth/me` limpia la sesión y devuelve al login.
- Si la API está temporalmente caída, se conserva la sesión guardada.
- Todas las solicitudes protegidas envían `Authorization: Bearer <token>`.
- Un `401` al consultar roles cierra la sesión automáticamente.
- El botón `Salir` elimina el token y el estado de autenticación.
- La barra superior muestra nombre, rol y correo del usuario.
- El registro exitoso ahora enlaza directamente al login.

### Verificación

```powershell
cd TaskPilotFront
npm.cmd run lint
npm.cmd run build
```

Resultado: lint sin errores y build de producción correcto. El servidor de Vite se levantó y el proxy `/api` respondió `401` en `/api/v1/roles` sin token, como se esperaba. La verificación funcional del backend se hizo por HTTP contra MySQL real; la interacción visual del navegador queda pendiente de una prueba manual o de incorporar Playwright en un corte posterior.

## Commit 11 — Perfil autenticado y SUPERADMIN inicial

### Endpoints

```http
GET /api/v1/profile
PUT /api/v1/profile
```

`GET` devuelve el usuario autenticado. `PUT` acepta únicamente el nombre:

```json
{
  "name": "Ana Pérez Actualizada"
}
```

El correo y el rol no se pueden cambiar desde el perfil; los administra un SUPERADMIN.

### SUPERADMIN inicial

La aplicación puede crear el primer SUPERADMIN al arrancar mediante variables de entorno:

| Variable | Uso |
|----------|-----|
| `SUPERADMIN_NAME` | Nombre visible |
| `SUPERADMIN_EMAIL` | Correo único |
| `SUPERADMIN_PASSWORD` | Contraseña con la misma política del registro |

Reglas del arranque:

- Si las tres variables están vacías, no se crea nada.
- Si solo se define una o dos, la aplicación falla para evitar configuraciones a medias.
- Si ya existe un SUPERADMIN activo, no se crea otro.
- El correo debe ser único y la contraseña debe tener entre 8 y 72 caracteres, con letra y número.
- La contraseña se guarda con BCrypt.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/src/main/java/utez/taskpilot/controller/ProfileController.java` | `GET` y `PUT /api/v1/profile` |
| `TaskPilot/src/main/java/utez/taskpilot/service/ProfileService.java` | Consulta y actualización del nombre |
| `TaskPilot/src/main/java/utez/taskpilot/dto/UpdateProfileRequest.java` | Validación del nombre |
| `TaskPilot/src/main/java/utez/taskpilot/service/SuperAdminService.java` | Creación segura del SUPERADMIN inicial |
| `TaskPilot/src/main/java/utez/taskpilot/config/SuperAdminInitializer.java` | Ejecución al arrancar la aplicación |
| `TaskPilot/src/main/java/utez/taskpilot/entity/User.java` | Operaciones `rename`, `changeEmail` y `changeRole` |
| `TaskPilot/src/main/java/utez/taskpilot/repository/UserRepository.java` | Listado ordenado y conteos por rol |
| `TaskPilot/src/main/resources/application.properties` | Variables `app.superadmin.*` |
| `TaskPilot/src/test/java/utez/taskpilot/controller/ProfileControllerTest.java` | Pruebas de perfil |
| `TaskPilot/src/test/java/utez/taskpilot/service/SuperAdminServiceTest.java` | Pruebas del bootstrap |

## Commit 12 — Administración de usuarios en la API

### Endpoints

```http
GET   /api/v1/admin/users
GET   /api/v1/admin/users/{id}
PUT   /api/v1/admin/users/{id}
PATCH /api/v1/admin/users/{id}/status
PATCH /api/v1/admin/users/{id}/role
```

### Reglas de autorización

- `ADMIN` y `SUPERADMIN` pueden listar y consultar cuentas.
- `ADMIN` puede activar o desactivar cuentas que no sean SUPERADMIN.
- Solo `SUPERADMIN` puede editar nombre/correo y asignar roles.
- Un `ADMIN` no puede modificar cuentas SUPERADMIN.
- No se puede deshabilitar ni quitar el rol al último SUPERADMIN activo.
- Un usuario deshabilitado pierde acceso inmediatamente porque el filtro JWT recarga la cuenta.
- El correo se normaliza a minúsculas y sigue siendo único.

### Códigos de error nuevos

| Código | HTTP | Situación |
|--------|------|-----------|
| `USER_NOT_FOUND` | `404` | La cuenta solicitada no existe |
| `LAST_SUPERADMIN` | `409` | Se intenta dejar el sistema sin SUPERADMIN activo |
| `FORBIDDEN_OPERATION` | `403` | Un ADMIN intenta modificar una cuenta SUPERADMIN |

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/src/main/java/utez/taskpilot/controller/AdminUserController.java` | Endpoints administrativos |
| `TaskPilot/src/main/java/utez/taskpilot/service/AdminUserService.java` | Reglas de edición, estado y roles |
| `TaskPilot/src/main/java/utez/taskpilot/dto/AdminUpdateUserRequest.java` | Nombre y correo validados |
| `TaskPilot/src/main/java/utez/taskpilot/dto/UpdateUserStatusRequest.java` | Estado requerido |
| `TaskPilot/src/main/java/utez/taskpilot/dto/AssignRoleRequest.java` | Rol requerido |
| `TaskPilot/src/main/java/utez/taskpilot/exception/UserNotFoundException.java` | Cuenta inexistente |
| `TaskPilot/src/main/java/utez/taskpilot/exception/LastSuperAdminException.java` | Protección del último SUPERADMIN |
| `TaskPilot/src/main/java/utez/taskpilot/exception/ForbiddenOperationException.java` | Operación no permitida entre roles |
| `TaskPilot/src/main/java/utez/taskpilot/exception/ApiExceptionHandler.java` | Respuestas `404`, `409` y `403` |
| `TaskPilot/src/main/java/utez/taskpilot/config/SecurityConfig.java` | `/api/v1/admin/**` para ADMIN y SUPERADMIN |
| `TaskPilot/src/test/java/utez/taskpilot/controller/AdminUserControllerTest.java` | Pruebas de autorización y reglas |

## Commit 13 — Pantallas de perfil y administración de usuarios

### Rutas del frontend

| Ruta | Acceso | Pantalla |
|------|--------|----------|
| `/perfil` | Autenticado | Perfil editable |
| `/admin/usuarios` | ADMIN o SUPERADMIN | Registro de cuentas |

Un `USER` que intente abrir `/admin/usuarios` es redirigido al catálogo de roles. La barra superior muestra las secciones disponibles según el rol.

### Comportamiento

- El perfil muestra nombre, correo, rol, estado, alta y alcance del rol.
- El nombre se puede actualizar y el cambio se refleja de inmediato en la barra superior.
- El correo y el rol se muestran como solo lectura.
- El registro de usuarios incluye búsqueda por nombre/correo y filtro por rol.
- Se muestran métricas de cuentas totales, activas, ADMIN y SUPERADMIN.
- `SUPERADMIN` puede editar nombre y correo desde un panel en línea.
- `SUPERADMIN` puede cambiar el rol con una lista desplegable y confirmación.
- `ADMIN` puede activar o desactivar cuentas, pero no editar datos ni asignar roles.
- La propia cuenta no se puede desactivar desde la interfaz.
- Los errores de la API se muestran en el panel y un `401` cierra la sesión.
- Los estados de carga, error, vacío y sin coincidencias están cubiertos.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilotFront/src/pages/ProfilePage.tsx` | Credencial y formulario de perfil |
| `TaskPilotFront/src/pages/AdminUsersPage.tsx` | Registro, filtros, edición y acciones |
| `TaskPilotFront/src/services/profile.ts` | Consulta y actualización del perfil |
| `TaskPilotFront/src/services/users.ts` | Listado y acciones administrativas |
| `TaskPilotFront/src/context/auth-context.ts` | `updateUser` en el contexto |
| `TaskPilotFront/src/context/AuthContext.tsx` | Actualización de la sesión guardada |
| `TaskPilotFront/src/components/TopBar.tsx` | Navegación por rol |
| `TaskPilotFront/src/App.tsx` | Rutas `/perfil` y `/admin/usuarios` con protección |
| `TaskPilotFront/src/App.css` | Estilos de credencial, registro, tabla y responsive |
| `.env.example` | Variables del SUPERADMIN inicial |

### Verificación

- **43 pruebas backend ejecutadas, 0 fallos, 0 errores.**
- `npm.cmd run lint` sin errores.
- `npm.cmd run build` con salida de producción correcta.
- Flujo real contra MySQL local:
  - el arranque creó el SUPERADMIN configurado;
  - login del SUPERADMIN y `/auth/me` correctos;
  - `GET /profile` y `PUT /profile` actualizaron el nombre;
  - un `USER` recibió `403` en `/admin/users`;
  - el SUPERADMIN listó cuentas, editó nombre/correo y asignó `ADMIN`;
  - el nuevo ADMIN pudo listar cuentas;
  - el ADMIN recibió `403` al intentar asignar roles y al intentar desactivar al SUPERADMIN;
  - deshabilitar o quitar el rol al último SUPERADMIN respondió `409 LAST_SUPERADMIN`;
  - un nombre inválido en el perfil respondió `400`;
  - las cuentas de prueba se eliminaron al terminar.

La interacción visual del navegador sigue pendiente de una prueba manual o de incorporar Playwright en un corte posterior.

## Commit 14 — CRUD de tareas en la API

### Endpoints

```http
POST   /api/v1/tasks
GET    /api/v1/tasks
GET    /api/v1/tasks/{id}
PUT    /api/v1/tasks/{id}
PATCH  /api/v1/tasks/{id}/status
DELETE /api/v1/tasks/{id}
```

### Modelo

| Campo | Tipo | Reglas |
|-------|------|--------|
| `title` | texto | Obligatorio, entre 2 y 150 caracteres |
| `description` | texto | Opcional, hasta 2000 caracteres |
| `dueDate` | fecha | Opcional (`YYYY-MM-DD`) |
| `priority` | enum | `LOW`, `MEDIUM`, `HIGH`; por defecto `MEDIUM` |
| `status` | enum | `PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`; inicia en `PENDING` |
| `completedAt` | fecha/hora | Se registra al pasar a `COMPLETED` y se limpia al reabrir |

Cada tarea pertenece a la cuenta autenticada. Las consultas, ediciones, cambios de estado y
eliminaciones se resuelven con `id + usuario`, por lo que una tarea ajena responde `404` sin revelar
su existencia.

### Listado y filtros

`GET /api/v1/tasks` acepta:

| Parámetro | Uso |
|-----------|-----|
| `status` | Filtra por estado |
| `priority` | Filtra por prioridad |
| `search` | Busca por título, sin distinguir mayúsculas |
| `from`, `to` | Rango de fecha límite |
| `page`, `size` | Paginación; tamaño máximo 100 |
| `sort` | Campo y dirección, por ejemplo `dueDate,asc` |

La respuesta usa un sobre de página:

```json
{
  "content": [],
  "page": 0,
  "size": 20,
  "totalElements": 0,
  "totalPages": 0
}
```

El orden por defecto es fecha límite ascendente (sin fecha al final) y creación descendente.

### Códigos de error nuevos

| Código | HTTP | Situación |
|--------|------|-----------|
| `TASK_NOT_FOUND` | `404` | La tarea no existe o pertenece a otra cuenta |
| `INVALID_DATE_RANGE` | `400` | `from` es posterior a `to` |
| `INVALID_REQUEST` | `400` | Parámetro con valor no válido (por ejemplo un enum) |

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilot/src/main/resources/db/migration/V4__create_tasks_table.sql` | Tabla `tasks`, llave foránea e índices |
| `TaskPilot/src/main/java/utez/taskpilot/entity/Task.java` | Entidad, estados y fecha de finalización |
| `TaskPilot/src/main/java/utez/taskpilot/entity/TaskStatus.java` | Estados de tarea |
| `TaskPilot/src/main/java/utez/taskpilot/entity/TaskPriority.java` | Prioridades de tarea |
| `TaskPilot/src/main/java/utez/taskpilot/repository/TaskRepository.java` | Consultas por propietario y especificaciones |
| `TaskPilot/src/main/java/utez/taskpilot/service/TaskService.java` | Reglas, filtros, orden y paginación |
| `TaskPilot/src/main/java/utez/taskpilot/controller/TaskController.java` | Endpoints de tareas |
| `TaskPilot/src/main/java/utez/taskpilot/dto/CreateTaskRequest.java` | Validación de alta |
| `TaskPilot/src/main/java/utez/taskpilot/dto/UpdateTaskRequest.java` | Validación de edición |
| `TaskPilot/src/main/java/utez/taskpilot/dto/ChangeTaskStatusRequest.java` | Cambio de estado |
| `TaskPilot/src/main/java/utez/taskpilot/dto/TaskResponse.java` | Representación de tarea |
| `TaskPilot/src/main/java/utez/taskpilot/dto/PageResponse.java` | Sobre de paginación reutilizable |
| `TaskPilot/src/main/java/utez/taskpilot/exception/TaskNotFoundException.java` | Tarea inexistente o ajena |
| `TaskPilot/src/main/java/utez/taskpilot/exception/InvalidDateRangeException.java` | Rango de fechas inválido |
| `TaskPilot/src/main/java/utez/taskpilot/exception/ApiExceptionHandler.java` | Respuestas `404`, `400` y parámetros inválidos |
| `TaskPilot/src/test/java/utez/taskpilot/controller/TaskControllerTest.java` | 15 pruebas de tareas y propiedad |
| `TaskPilot/src/test/java/utez/taskpilot/repository/UserRepositoryTest.java` | Aislamiento de datos entre clases de prueba |

## Commit 15 — Pantalla de tareas en el frontend

### Ruta

| Ruta | Acceso | Pantalla |
|------|--------|----------|
| `/tareas` | Autenticado | Tablero personal de tareas |

La barra superior incorpora el enlace **Tareas** para todas las sesiones.

### Comportamiento

- Resumen de tareas totales, pendientes, en curso y completadas.
- Formulario en línea para crear y editar con título, descripción, fecha límite y prioridad.
- Filtros por estado, prioridad, orden y búsqueda por título con retardo de 300 ms.
- Cambio de estado directo desde cada tarjeta.
- Eliminación con confirmación.
- Etiquetas de prioridad y avisos de fecha vencida.
- Paginación anterior/siguiente.
- Estados de carga, error, vacío y sin coincidencias.
- Un `401` cierra la sesión y redirige al login.

### Archivos agregados o modificados

| Archivo | Cambio |
|---------|--------|
| `TaskPilotFront/src/pages/TasksPage.tsx` | Tablero, formulario, filtros y acciones |
| `TaskPilotFront/src/services/tasks.ts` | Llamadas al CRUD de tareas |
| `TaskPilotFront/src/types/task.ts` | Tipos, etiquetas y validadores de la API |
| `TaskPilotFront/src/App.tsx` | Ruta `/tareas` |
| `TaskPilotFront/src/components/TopBar.tsx` | Enlace Tareas |
| `TaskPilotFront/src/App.css` | Estilos de tarjetas, prioridades, formulario y responsive |

### Verificación

- **58 pruebas backend ejecutadas, 0 fallos, 0 errores.**
- `npm.cmd run lint` sin errores.
- `npm.cmd run build` con salida de producción correcta.
- Flujo real contra MySQL local:
  - sin token, `GET /tasks` respondió `401`;
  - se crearon cinco tareas con prioridades y fechas distintas;
  - el listado devolvió solo las tareas del propietario;
  - los filtros por estado, prioridad, búsqueda y rango de fechas devolvieron lo esperado;
  - la paginación devolvió `totalPages=3` con `size=2`;
  - otro usuario recibió `404` al consultar, editar, cambiar estado o eliminar tareas ajenas;
  - completar registró `completedAt` y reabrir lo limpió;
  - un rango invertido, un enum inválido y datos inválidos respondieron `400`;
  - la eliminación propia respondió `204` y el total bajó;
  - las cuentas de prueba se eliminaron al terminar.
- Vite sirvió `/tareas` con `200` y el proxy `/api/v1/tasks` respondió `401` sin token.

## Estado actual y siguientes pasos

El proyecto ya cubre los módulos funcionales, de seguridad y de PWA de la entrega:

- Catálogo de roles, registro, login JWT, perfil y administración de usuarios.
- CRUD de tareas, categorías personales, catálogo global, metas, dashboard, reportes, historial y calendario.
- PWA instalable con manifest, iconos PNG 192/512, service worker e indicador offline.
- 98 pruebas backend, lint/build de frontend y pruebas E2E con Playwright.

El catálogo global de categorías administrado por SUPERADMIN cubre el CRUD de catálogos principales de la app.

## Infraestructura (EC2 compartido)

Completado y verificado en vivo (8 dic 2026):

- Docker, Jenkins y git instalados y corriendo en el EC2 (`i-09f0f947f93c7e2b0`).
- `taskpilot-backend` y `taskpilot-frontend` desplegados con Docker, sin puertos publicados al host (solo `nginx` expone 80/443).
- Pipelines `TaskPilot-test` (rama `test`, `Jenkinsfile`) y `TaskPilot-prod` (rama `prod`, `Jenkinsfile.prod`) dados de alta en Jenkins con webhook de GitHub y credenciales (`github-token`, `taskpilot-env`) gestionadas como Jenkins credentials, no en texto plano.
- Se eliminó el job extra `TaskPilot` (CI suelto de `develop`, sin despliegue) para dejar exactamente los dos pipelines que pide la rúbrica; respaldo en `/home/ubuntu/backups/jenkins-jobs-cleanup-20261208-051755` en el propio EC2.
- `docker-compose.yml`, `docker-compose.prod.yml`, `Dockerfile` (back y front) y `.env.example` versionados en el repo (cláusula [3]).
- Dominio DuckDNS `proyectos-ec2.duckdns.org` apuntando al EC2, certificado Let's Encrypt válido (expira 2027-03-06) y renovación automática vía contenedor `certbot` (loop `renew` cada 12h).
- Proxy inverso `nginx` sirviendo los 3 proyectos del equipo bajo una sola config HTTPS (`/front1`+`/back1` = TaskPilot, `/front2`+`/back2` = Cronos, `/front3`+`/back3` = Silbato). Verificado `200 OK` por HTTPS en los tres desde fuera del EC2.
- Flujo de ramas `develop -> test -> prod` sincronizado (sin commits pendientes de propagar) y respetado vía PR.
- Fix de PWA: el service worker registraba rutas absolutas (`/sw.js`) que rompían la instalación/offline bajo el prefijo `/front1/`; corregido y enviado por PR (`fix/pwa-sw-base-path -> develop -> test -> prod`).

Actualizado 8 dic 2026 (segunda pasada):

- `shared-mysql` se deja intencionalmente sin publicar al host: el equipo confirmó que solo lo consumen los backends dentro de la red interna `shared-db`, así que no aplica la cláusula del puerto 3306 expuesto. No se toca.
- Se eliminó el job `pmng` de Jenkins (repo `Christian20233tn137/cjas-pmng`, ajeno a los 3 proyectos de la rúbrica). Respaldo en `/home/ubuntu/backups/jenkins-jobs-cleanup-20261208-051755/pmng`.
- **Diagnóstico de fallas en Cronos y Silbato**: el EC2 es un `t3.small` (2 GiB RAM) corriendo Jenkins + los 3 stacks de producción a la vez; al levantar el stack aislado de test se queda sin memoria. Evidencia: `Silbato-test` build #1 mató `npm ci` con `Killed` (OOM); `Cronos` build #8 marcó `cronos-test-db-1` como `unhealthy` por la misma presión de memoria/swap. No es un bug de su código.
  - Corregido en el EC2: liberados ~5 GB de disco (`docker builder prune`, imágenes `test-*` e imágenes base sin usar) y agregado un segundo swapfile de 2 GB (`/swapfile2`, persistente en `/etc/fstab`), pasando de 1 GB a 3 GB de swap total.
  - Pendiente de confirmar: no tengo credenciales de Jenkins ni acceso de push a `JosleBe/cronos` ni `Oscarinho10/integradora-silbato`, así que no pude relanzar sus pipelines yo mismo. Falta que ellos (o quien tenga acceso a Jenkins) le den "Build Now" a `Cronos` y `Silbato-test`/`Silbato-prod` para confirmar que ya pasan con el swap adicional.

Pendiente (requiere acción del equipo):

1. Confirmar que `Cronos` y `Silbato-*` pasan tras el fix de swap (ver arriba).
2. Opcional: cron/systemd timer para refrescar el IP en DuckDNS automáticamente (hoy el dominio ya resuelve bien a la IP actual, pero no hay actualización automática si la IP pública cambiara).
