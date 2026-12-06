import { useCallback, useEffect, useState } from 'react'
import { AppLink } from '../components/AppLink'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import { fetchDashboard } from '../services/analytics'
import type { Dashboard } from '../types/analytics'
import { GOAL_PERIOD_LABELS, type Goal } from '../types/goal'
import { TASK_PRIORITY_LABELS } from '../types/task'

type LoadState = 'loading' | 'success' | 'error'

function formatLongDate(value: string): string {
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function formatShortDate(value: string | null): string {
  if (!value) {
    return 'Sin fecha'
  }

  const date = new Date(value.length > 10 ? value : `${value}T12:00:00`)
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

function GoalRow({ goal }: { goal: Goal }) {
  return (
    <li className="dash-goal">
      <div className="dash-goal__head">
        <div>
          <span className="dash-goal__period">{GOAL_PERIOD_LABELS[goal.periodType]}</span>
          <strong>{goal.title}</strong>
        </div>
        <span className="dash-goal__progress">{goal.progress}%</span>
      </div>
      <div className="progress-track">
        <span style={{ width: `${goal.progress}%` }} />
      </div>
      <p>
        {goal.completedTasks} de {goal.totalTasks} tareas completadas · hasta{' '}
        {formatShortDate(goal.endDate)}
      </p>
    </li>
  )
}

export function DashboardPage() {
  const { user, token, logout } = useAuth()
  const [data, setData] = useState<Dashboard | null>(null)
  const [state, setState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [requestId, setRequestId] = useState(0)

  const reload = useCallback(() => {
    setState('loading')
    setErrorMessage('')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    document.title = 'TaskPilot · Mi día'
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchDashboard(token, undefined, controller.signal)
      .then((dashboard) => {
        setData(dashboard)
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

  if (!user) {
    return null
  }

  const firstName = user.name.split(' ')[0]
  const loading = state === 'loading'

  return (
    <div className="app-shell">
      <TopBar
        user={user}
        onLogout={logout}
        statusState={state}
        statusLabel={loading ? 'Cargando' : state === 'error' ? 'No disponible' : 'Listo'}
      />

      <main className="dashboard-layout">
        <section className="dash-hero" aria-labelledby="dashboard-title">
          <div>
            <p className="eyebrow">{data ? formatLongDate(data.date) : 'Tu espacio de trabajo'}</p>
            <h1 className="admin-title" id="dashboard-title">
              Hola, <span>{firstName}</span>
            </h1>
            <p className="lede">
              Organiza tus metas, divídelas en tareas y avanza paso a paso. Aquí tienes lo que sigue.
            </p>
            <div className="dash-quick">
              <AppLink
                className="submit-button dash-quick__button"
                to={data && data.weeklyGoals.length + data.monthlyGoals.length > 0 ? '/tareas' : '/metas'}
              >
                <span>
                  {data && data.weeklyGoals.length + data.monthlyGoals.length > 0
                    ? 'Crear una tarea'
                    : 'Crear mi primera meta'}
                </span>
                <span aria-hidden="true">→</span>
              </AppLink>
              <AppLink
                className="text-button dash-quick__link"
                to={data && data.weeklyGoals.length + data.monthlyGoals.length > 0 ? '/metas' : '/tareas'}
              >
                {data && data.weeklyGoals.length + data.monthlyGoals.length > 0
                  ? 'Ver mis metas'
                  : 'Crear una tarea independiente'}
              </AppLink>
            </div>
          </div>

          <div className="dash-score" aria-label="Cumplimiento diario">
            <span className="dash-score__value">{loading ? '—' : `${data?.dailyCompletionRate ?? 0}%`}</span>
            <span className="dash-score__label">Cumplimiento de hoy</span>
            <div className="progress-track progress-track--large">
              <span style={{ width: `${data?.dailyCompletionRate ?? 0}%` }} />
            </div>
          </div>
        </section>

        {state === 'error' && (
          <div className="state-panel" role="alert">
            <p className="state-panel__code">Error / API</p>
            <h3>No se pudo cargar tu panel</h3>
            <p>{errorMessage} Verifica que el backend esté corriendo y vuelve a intentar.</p>
            <button className="retry-button" type="button" onClick={reload}>
              Reintentar
            </button>
          </div>
        )}

        {state !== 'error' && (
          <>
            <section className="dash-metrics" aria-label="Métricas de hoy">
              <article className="dash-metric">
                <span className="dash-metric__label">Programadas hoy</span>
                <strong>{loading ? '—' : data?.totalToday}</strong>
                <span className="dash-metric__hint">{data?.totalTasks ?? 0} en total</span>
              </article>
              <article className="dash-metric dash-metric--done">
                <span className="dash-metric__label">Completadas</span>
                <strong>{loading ? '—' : data?.completedToday}</strong>
                <span className="dash-metric__hint">{data?.completedTasks ?? 0} históricas</span>
              </article>
              <article className="dash-metric">
                <span className="dash-metric__label">Pendientes</span>
                <strong>{loading ? '—' : data?.pendingToday}</strong>
                <span className="dash-metric__hint">{data?.pendingTasks ?? 0} abiertas</span>
              </article>
              <article className="dash-metric dash-metric--danger">
                <span className="dash-metric__label">Vencidas</span>
                <strong>{loading ? '—' : data?.overdueToday}</strong>
                <span className="dash-metric__hint">Requieren atención</span>
              </article>
            </section>

            <div className="dash-grid">
              <section className="admin-panel" aria-labelledby="priority-title">
                <div className="admin-panel__title">
                  <h2 id="priority-title">Prioridades</h2>
                  <AppLink className="text-button" to="/tareas">
                    Ver tablero
                  </AppLink>
                </div>

                {loading && (
                  <div className="roster-skeleton" aria-hidden="true">
                    {[0, 1, 2].map((item) => (
                      <span key={item} />
                    ))}
                  </div>
                )}

                {!loading && data && data.priorityTasks.length === 0 && (
                  <div className="dash-empty">
                    <p className="state-panel__code">Todo al día</p>
                    <h3>No tienes tareas abiertas</h3>
                    <p>Crea una tarea para empezar a mover tu día.</p>
                    <AppLink className="retry-button" to="/tareas">
                      Ir a tareas
                    </AppLink>
                  </div>
                )}

                {!loading && data && data.priorityTasks.length > 0 && (
                  <ul className="dash-task-list">
                    {data.priorityTasks.map((task) => (
                      <li className="dash-task" key={task.id}>
                        <span
                          className={`dash-task__priority dash-task__priority--${task.priority}`}
                          aria-hidden="true"
                        />
                        <div className="dash-task__body">
                          <strong>{task.title}</strong>
                          <span>
                            {TASK_PRIORITY_LABELS[task.priority]} · {formatShortDate(task.dueDate)}
                            {task.category ? ` · ${task.category.name}` : ''}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="admin-panel" aria-labelledby="goals-title">
                <div className="admin-panel__title">
                  <h2 id="goals-title">Metas activas</h2>
                  <AppLink className="text-button" to="/metas">
                    Gestionar
                  </AppLink>
                </div>

                {loading && (
                  <div className="roster-skeleton" aria-hidden="true">
                    {[0, 1].map((item) => (
                      <span key={item} />
                    ))}
                  </div>
                )}

                {!loading && data && data.weeklyGoals.length === 0 && data.monthlyGoals.length === 0 && (
                  <div className="dash-empty">
                    <p className="state-panel__code">Sin metas</p>
                    <h3>Aún no tienes metas</h3>
                    <p>
                      Empieza por elegir algo que quieras lograr. Después podrás agregar tareas como pasos para avanzar.
                    </p>
                    <AppLink className="retry-button" to="/metas">
                      Crear meta
                    </AppLink>
                  </div>
                )}

                {!loading && data && (data.weeklyGoals.length > 0 || data.monthlyGoals.length > 0) && (
                  <ul className="dash-goal-list">
                    {data.weeklyGoals.map((goal) => (
                      <GoalRow key={`weekly-${goal.id}`} goal={goal} />
                    ))}
                    {data.monthlyGoals.map((goal) => (
                      <GoalRow key={`monthly-${goal.id}`} goal={goal} />
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>Tu espacio de trabajo</span>
      </footer>
    </div>
  )
}
