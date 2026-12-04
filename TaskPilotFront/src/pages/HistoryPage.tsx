import { useCallback, useEffect, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import { fetchHistory } from '../services/analytics'
import { fetchCategories } from '../services/categories'
import type { Category } from '../types/category'
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  type Task,
  type TaskPage,
  type TaskPriority,
  type TaskStatus,
} from '../types/task'

type LoadState = 'loading' | 'success' | 'error'

const PAGE_SIZE = 10

function formatDate(value: string | null): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value.length > 10 ? value : `${value}T12:00:00`)
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function HistoryPage() {
  const { user, token, logout } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [data, setData] = useState<TaskPage | null>(null)
  const [state, setState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [requestId, setRequestId] = useState(0)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [status, setStatus] = useState<'ALL' | TaskStatus>('ALL')
  const [priority, setPriority] = useState<'ALL' | TaskPriority>('ALL')
  const [categoryId, setCategoryId] = useState<'ALL' | number>('ALL')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(0)

  const reload = useCallback(() => {
    setErrorMessage('')
    setState('loading')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    document.title = 'TaskPilot · Historial'
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search)
      setPage(0)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchCategories(token, false, controller.signal)
      .then(setCategories)
      .catch(() => {
        // El filtro por categoría es opcional.
      })

    return () => controller.abort()
  }, [token])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchHistory(
      token,
      {
        from: from || undefined,
        to: to || undefined,
        status: status === 'ALL' ? undefined : status,
        priority: priority === 'ALL' ? undefined : priority,
        categoryId: categoryId === 'ALL' ? undefined : categoryId,
        search: debouncedSearch || undefined,
        page,
        size: PAGE_SIZE,
      },
      controller.signal,
    )
      .then((result) => {
        setData(result)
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
  }, [categoryId, debouncedSearch, from, logout, page, priority, requestId, status, to, token])

  function clearFilters() {
    setFrom('')
    setTo('')
    setStatus('ALL')
    setPriority('ALL')
    setCategoryId('ALL')
    setSearch('')
    setPage(0)
  }

  if (!user) {
    return null
  }

  const loading = state === 'loading'
  const totalElements = data?.totalElements ?? 0
  const totalPages = data?.totalPages ?? 0

  return (
    <div className="app-shell">
      <TopBar
        user={user}
        onLogout={logout}
        statusState={state}
        statusLabel={loading ? 'Consultando' : state === 'error' ? 'Sin respuesta' : 'Historial listo'}
        endpoint="GET /api/v1/history"
      />

      <main className="admin-layout">
        <section className="admin-head" aria-labelledby="history-title">
          <div>
            <p className="eyebrow">Archivo / Historial</p>
            <h1 className="admin-title" id="history-title">
              Actividad <span>registrada</span>
            </h1>
            <p className="lede">
              Consulta tareas completadas y movimientos anteriores. Filtra por fecha, categoría,
              estado o prioridad para encontrar cualquier registro.
            </p>
          </div>

          <dl className="admin-stats" aria-label="Resumen del historial">
            <div>
              <dt>Registros</dt>
              <dd>{loading ? '—' : totalElements.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Página</dt>
              <dd>{loading ? '—' : `${page + 1}/${Math.max(totalPages, 1)}`}</dd>
            </div>
          </dl>
        </section>

        <section className="admin-panel" aria-labelledby="history-list-title">
          <div className="history-filters">
            <label className="admin-search">
              <span>Buscar</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Título o descripción"
              />
            </label>

            <label className="admin-filter">
              <span>Desde</span>
              <input type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(0) }} />
            </label>

            <label className="admin-filter">
              <span>Hasta</span>
              <input type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(0) }} />
            </label>

            <label className="admin-filter">
              <span>Estado</span>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as 'ALL' | TaskStatus)
                  setPage(0)
                }}
              >
                <option value="ALL">Todos</option>
                {TASK_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {TASK_STATUS_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-filter">
              <span>Prioridad</span>
              <select
                value={priority}
                onChange={(event) => {
                  setPriority(event.target.value as 'ALL' | TaskPriority)
                  setPage(0)
                }}
              >
                <option value="ALL">Todas</option>
                {TASK_PRIORITIES.map((item) => (
                  <option key={item} value={item}>
                    {TASK_PRIORITY_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-filter">
              <span>Categoría</span>
              <select
                value={categoryId === 'ALL' ? 'ALL' : String(categoryId)}
                onChange={(event) => {
                  setCategoryId(event.target.value === 'ALL' ? 'ALL' : Number(event.target.value))
                  setPage(0)
                }}
              >
                <option value="ALL">Todas</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <button className="text-button history-clear" type="button" onClick={clearFilters}>
              Limpiar filtros
            </button>
          </div>

          <div className="admin-panel__title">
            <h2 id="history-list-title">Registros</h2>
            <span>{loading ? 'Sincronizando' : `${totalElements} resultados`}</span>
          </div>

          {state === 'error' && (
            <div className="state-panel" role="alert">
              <p className="state-panel__code">Error / API</p>
              <h3>No se pudo cargar el historial</h3>
              <p>{errorMessage} Verifica que el backend esté corriendo y vuelve a intentar.</p>
              <button className="retry-button" type="button" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          {state === 'loading' && (
            <div className="roster-skeleton" aria-hidden="true">
              {[0, 1, 2].map((item) => (
                <span key={item} />
              ))}
            </div>
          )}

          {state === 'success' && data && data.content.length === 0 && (
            <div className="state-panel" role="status">
              <p className="state-panel__code">Historial / Vacío</p>
              <h3>No hay registros que coincidan</h3>
              <p>Ajusta los filtros o completa tareas para llenar tu historial.</p>
              <button className="retry-button" type="button" onClick={clearFilters}>
                Limpiar filtros
              </button>
            </div>
          )}

          {state === 'success' && data && data.content.length > 0 && (
            <ul className="history-list">
              {data.content.map((task: Task) => (
                <li className="history-row" key={task.id}>
                  <span
                    className={`history-row__priority history-row__priority--${task.priority}`}
                    aria-hidden="true"
                  />
                  <div className="history-row__body">
                    <div className="history-row__title">
                      <strong>{task.title}</strong>
                      <span className={`status-chip status-chip--task-${task.status}`}>
                        <span />
                        {TASK_STATUS_LABELS[task.status]}
                      </span>
                      {task.category && (
                        <span
                          className="task-category"
                          style={{ borderColor: task.category.color, color: task.category.color }}
                        >
                          {task.category.name}
                        </span>
                      )}
                    </div>
                    {task.description && <p>{task.description}</p>}
                    <div className="history-row__meta">
                      <span>{TASK_PRIORITY_LABELS[task.priority]}</span>
                      <span>Límite {formatDate(task.dueDate)}</span>
                      <span>{task.completedAt ? `Completada ${formatDate(task.completedAt)}` : `Creada ${formatDate(task.createdAt)}`}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {state === 'success' && totalPages > 1 && (
            <div className="pagination">
              <button
                className="refresh-button"
                type="button"
                onClick={() => setPage((current) => Math.max(current - 1, 0))}
                disabled={page === 0}
              >
                Anterior
              </button>
              <span>
                Página {page + 1} de {totalPages}
              </span>
              <button
                className="refresh-button"
                type="button"
                onClick={() => setPage((current) => Math.min(current + 1, totalPages - 1))}
                disabled={page + 1 >= totalPages}
              >
                Siguiente
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>{`Sesión ${user.role} · historial`}</span>
      </footer>
    </div>
  )
}
