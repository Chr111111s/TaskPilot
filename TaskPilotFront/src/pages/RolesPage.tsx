import { useCallback, useEffect, useState } from 'react'
import { RoleCard } from '../components/RoleCard'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/auth'
import { fetchRoles } from '../services/roles'
import type { Role } from '../types/role'

type LoadState = 'loading' | 'success' | 'error'

export function RolesPage() {
  const { user, token, logout } = useAuth()
  const [roles, setRoles] = useState<Role[]>([])
  const [state, setState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [requestId, setRequestId] = useState(0)

  const reload = useCallback(() => {
    setState('loading')
    setErrorMessage('')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    document.title = 'TaskPilot · Roles del sistema'
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchRoles(token, controller.signal)
      .then((data) => {
        setRoles(data)
        setState('success')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }

        if (error instanceof ApiRequestError && error.status === 401) {
          logout()
          return
        }

        setErrorMessage(error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
        setState('error')
      })

    return () => controller.abort()
  }, [logout, requestId, token])

  const isLoading = state === 'loading'
  const isError = state === 'error'
  const isEmpty = state === 'success' && roles.length === 0

  return (
    <div className="app-shell">
      <TopBar
        user={user}
        onLogout={logout}
        statusState={state}
        statusLabel={isLoading ? 'Conectando' : isError ? 'API sin respuesta' : 'API en línea'}
        endpoint="GET /api/v1/roles"
      />

      <main className="roles-layout">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">Catálogo / Control de acceso</p>

          <h1 id="page-title">
            Roles del <span>sistema</span>
          </h1>

          <p className="lede">
            Tres niveles de acceso para operar TaskPilot. Cada rol hereda el alcance del anterior y
            suma responsabilidades de administración.
          </p>

          <dl className="intro-meta">
            <div>
              <dt>Roles</dt>
              <dd>{isLoading ? '—' : roles.length.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Sesión</dt>
              <dd>{user?.role ?? '—'}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>{isLoading ? 'Consultando' : isError ? 'Sin conexión' : 'Sincronizado'}</dd>
            </div>
          </dl>

          <div className="scope-legend">
            <span className="scope-legend__ticks" aria-hidden="true">
              <span className="is-filled" />
              <span className="is-filled" />
              <span />
            </span>
            <p>El alcance crece de 1 a 3. Los permisos se validan en el backend.</p>
          </div>
        </section>

        <section className="ladder" aria-labelledby="ladder-title" aria-busy={isLoading}>
          <div className="ladder-head">
            <div>
              <p className="eyebrow">Clearance</p>
              <h2 id="ladder-title">Niveles de acceso</h2>
            </div>

            <button className="refresh-button" type="button" onClick={reload} disabled={isLoading}>
              {isLoading ? 'Consultando…' : 'Actualizar'}
            </button>
          </div>

          {isLoading && (
            <div className="role-list role-list--loading" aria-hidden="true">
              {[0, 1, 2].map((item) => (
                <div className="role-skeleton" key={item}>
                  <span className="role-skeleton__marker" />
                  <div className="role-skeleton__card">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div className="state-panel" role="alert">
              <p className="state-panel__code">Error / API</p>
              <h3>No se pudo cargar el catálogo</h3>
              <p>
                {errorMessage} Verifica que el backend esté corriendo en <code>localhost:8080</code>{' '}
                y vuelve a intentar.
              </p>
              <button className="retry-button" type="button" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          {isEmpty && (
            <div className="state-panel" role="status">
              <p className="state-panel__code">Catálogo / Vacío</p>
              <h3>No hay roles registrados</h3>
              <p>
                Ejecuta las migraciones de Flyway para sembrar los roles iniciales y vuelve a
                intentar.
              </p>
              <button className="retry-button" type="button" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          {state === 'success' && roles.length > 0 && (
            <ol className="role-list">
              {roles.map((role, index) => (
                <RoleCard key={role.id} role={role} index={index} />
              ))}
            </ol>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>
          {isLoading
            ? 'Consultando API…'
            : `${roles.length} roles · ${isError ? 'sin conexión' : `sesión ${user?.role ?? '—'}`}`}
        </span>
      </footer>
    </div>
  )
}
