# TaskPilotFront

Frontend React 19 + TypeScript + Vite de TaskPilot Personal.

## Rutas principales

- `/login`, `/registro`: acceso público.
- `/`: dashboard personal.
- `/tareas`: tablero y CRUD de tareas.
- `/categorias`: categorías personales y catálogo global.
- `/metas`: metas y asociación de tareas.
- `/reportes`: reportes diarios, semanales y mensuales.
- `/historial`: historial filtrable y paginado.
- `/perfil`: datos de perfil y cambio de contraseña.
- `/admin/usuarios`: administración de cuentas.
- `/roles`: catálogo secundario de roles.

## Desarrollo

```powershell
npm.cmd install
npm.cmd run dev
```

Vite escucha en `http://localhost:5173` y redirige `/api` al backend de `http://localhost:8080`.

## Calidad

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

La suite Playwright incluye smoke tests de login, navegación autenticada y protección de rutas administrativas.

Si Chromium no está instalado:

```powershell
npx.cmd playwright install chromium
```
