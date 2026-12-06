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
- Node.js 24 y npm.
- MySQL 8 para ejecución con persistencia local.
- Docker y Docker Compose para el despliegue en contenedores.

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

## Ejecutar todo con Docker Compose

1. Crea el archivo local de variables y cambia los secretos:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Levanta MySQL, backend y frontend:

   ```powershell
   docker compose up -d --build
   docker compose ps
   ```

3. Abre la aplicación:

   - Frontend: `http://localhost` (`FRONTEND_PORT`, por defecto `80`)
   - Backend directo: `http://localhost:8089` (`BACKEND_PORT`)
   - Health check: `http://localhost:8089/actuator/health`

Nginx sirve el frontend y reenvía `/api/` al backend, por lo que el navegador usa el mismo origen y no necesita CORS. MySQL no publica puertos al host; solo es accesible dentro de la red de Compose.

Para detener el stack:

```powershell
docker compose down
```

Para detenerlo y borrar los datos de MySQL:

```powershell
docker compose down -v
```

### Despliegue en EC2

El mismo `docker-compose.yml` funciona en el EC2. Solo cambia `.env` con contraseñas fuertes, un `JWT_SECRET` real y `CORS_ALLOWED_ORIGINS` con la IP o dominio público. La base de datos del EC2 es el servicio `db` y guarda sus datos en un volumen persistente de Compose, independiente de la base local de desarrollo.

Para mover datos desde la base local al EC2:

```powershell
# En local: respaldo
docker compose -f docker-compose.dev.yml exec mysql mysqldump -u taskpilot_user -p taskpilot > respaldo.sql

# En el EC2: restaurar (servicio db del compose)
docker compose exec -T db mysql -u taskpilot_user -p taskpilot < respaldo.sql
```

Si en el EC2 se usa una base externa (por ejemplo RDS), ajusta `DB_HOST` y elimina o desactiva el servicio `db` y el `depends_on` del backend en el compose.

### Pipeline de Jenkins

El `Jenkinsfile` ejecuta pruebas del backend, lint y build del frontend, construye ambas imágenes y valida el compose. La etapa de despliegue es opcional y se activa con el parámetro `DEPLOY`; requiere una credencial de tipo *Secret file* con ID `taskpilot-env` cuyo contenido sea el `.env` de producción.

El agente de Jenkins debe tener Java 25, Node.js 24 con npm, Docker y Docker Compose. El pipeline está pensado para un agente Linux porque usa `sh`.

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

Pendientes para cerrar la entrega:

- Terraform/IaC y preparación del host AWS EC2.
- Webhooks de GitHub y separación de pipelines de test/prod.
- Nginx en el host, HTTPS, DuckDNS y certificados con Certbot.
