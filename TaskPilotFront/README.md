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
- `/calendario`: calendario mensual de vencimientos.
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

La suite Playwright incluye login, PWA/offline, navegación autenticada y recorrido de tareas, categorías, metas, reportes, historial y calendario.

La aplicación incluye manifest, icono, service worker de recursos estáticos y banner de conectividad offline.

Si Chromium no está instalado:

```powershell
npx.cmd playwright install chromium
```
