# TaskPilot Personal

Aplicación full-stack para organizar tareas personales, categorías, metas y analítica.

## Estructura

- `TaskPilot/`: API REST con Spring Boot, Spring Security/JWT, JPA, Flyway y MySQL.
- `TaskPilotFront/`: frontend React 19, TypeScript y Vite.
- `AVANCES.md`: historial técnico y funcional de la implementación.

## Funcionalidades

- Registro e inicio de sesión JWT.
- Registro público asignado siempre al rol `USER`.
- Perfil, cambio de contraseña y cierre de sesión.
- Roles `USER`, `ADMIN` y `SUPERADMIN`.
- Administración de usuarios y creación de cuentas por SUPERADMIN.
- CRUD de tareas, filtros, estados y prioridades.
- Categorías personales y catálogo global administrado por SUPERADMIN.
- Metas diarias, semanales y mensuales con progreso derivado de tareas asociadas.
- Dashboard, reportes, historial paginado y calendario mensual.
- OpenAPI/Swagger UI y health check.
- PWA instalable con manifest, iconos PNG 192/512, service worker y detección offline.
- Pruebas backend y pruebas E2E con Playwright.

## Requisitos

- Java 25.
- Maven Wrapper incluido.
- Node.js y npm.
- MySQL 8 para ejecución con persistencia local.

## Variables principales del backend

```text
DB_HOST=localhost
DB_PORT=3306
DB_NAME=taskpilot
DB_USER=taskpilot_user
DB_PASSWORD=
JWT_SECRET=secreto-de-al-menos-32-caracteres
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Credenciales opcionales para crear el primer SUPERADMIN:

```text
SUPERADMIN_NAME=
SUPERADMIN_EMAIL=
SUPERADMIN_PASSWORD=
```

`JWT_SECRET` es obligatorio en ejecución real. El secreto no debe versionarse.

## Ejecutar backend

```powershell
cd TaskPilot
$env:JAVA_HOME="$env:USERPROFILE\.jdks\openjdk-25.0.2"
.\mvnw.cmd spring-boot:run
```

La API queda en `http://localhost:8080`.

- Health check: `GET http://localhost:8080/actuator/health`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

## Ejecutar frontend

```powershell
cd TaskPilotFront
npm.cmd install
npm.cmd run dev
```

El frontend queda en `http://localhost:5173` y usa el proxy `/api` hacia `http://localhost:8080`.

## Pruebas

Backend:

```powershell
cd TaskPilot
$env:JAVA_HOME="$env:USERPROFILE\.jdks\openjdk-25.0.2"
.\mvnw.cmd test
```

El resultado actual es **98 pruebas aprobadas** con H2 en modo MySQL.

Frontend:

```powershell
cd TaskPilotFront
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

Playwright instala Chromium la primera vez con:

```powershell
npx.cmd playwright install chromium
```

## Flujo Git

- `main`: línea principal.
- `develop`: integración de entregas aprobadas.
- `feature/*`: trabajo funcional progresivo.
- `test` y `prod`: ramas de despliegue. Actualmente apuntan al commit inicial; falta integrarlas por PR desde `develop`.

## Pendiente de infraestructura

El despliegue todavía no forma parte de esta entrega:

- Dockerfiles y `docker-compose.yml` de producción.
- Terraform/IaC y despliegue en AWS EC2.
- Jenkins, webhooks y pipelines de test/prod.
- Nginx, HTTPS, DuckDNS y certificados con Certbot.
