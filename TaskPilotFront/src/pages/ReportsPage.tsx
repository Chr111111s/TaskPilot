import { useCallback, useEffect, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import { fetchDailyReport, fetchMonthlyReport, fetchWeeklyReport } from '../services/analytics'
import type { DailyReport, MonthlyReport, WeeklyReport } from '../types/analytics'
import { GOAL_PERIOD_LABELS, type Goal } from '../types/goal'

type LoadState = 'loading' | 'success' | 'error'
type Mode = 'daily' | 'weekly' | 'monthly'

type ReportData =
  | { mode: 'daily'; report: DailyReport }
  | { mode: 'weekly'; report: WeeklyReport }
  | { mode: 'monthly'; report: MonthlyReport }

function todayInput(): string {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

function formatLong(value: string): string {
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function formatShort(value: string): string {
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat('es-MX', { weekday: 'short', day: '2-digit' }).format(date)
}

function GoalMini({ goal }: { goal: Goal }) {
  return (
    <li className="report-goal">
      <div>
        <span className="report-goal__period">{GOAL_PERIOD_LABELS[goal.periodType]}</span>
        <strong>{goal.title}</strong>
      </div>
      <div className="report-goal__bar">
        <div className="progress-track">
          <span style={{ width: `${goal.progress}%` }} />
        </div>
        <span>{goal.progress}%</span>
      </div>
    </li>
  )
}

export function ReportsPage() {
  const { user, token, logout } = useAuth()
  const [mode, setMode] = useState<Mode>('weekly')
  const [date, setDate] = useState<string>(todayInput())
  const [data, setData] = useState<ReportData | null>(null)
  const [state, setState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [requestId, setRequestId] = useState(0)

  const reload = useCallback(() => {
    setState('loading')
    setErrorMessage('')
    setRequestId((id) => id + 1)
  }, [])

  function selectMode(next: Mode) {
    setState('loading')
    setErrorMessage('')
    setMode(next)
  }

  function selectDate(next: string) {
    setState('loading')
    setErrorMessage('')
    setDate(next)
  }

  useEffect(() => {
    document.title = 'TaskPilot · Reportes'
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()
    const selected = new Date(`${date}T12:00:00`)
    const request =
      mode === 'daily'
        ? fetchDailyReport(token, date, controller.signal).then(
            (report): ReportData => ({ mode: 'daily', report }),
          )
        : mode === 'weekly'
          ? fetchWeeklyReport(token, date, controller.signal).then(
              (report): ReportData => ({ mode: 'weekly', report }),
            )
          : fetchMonthlyReport(
              token,
              selected.getFullYear(),
              selected.getMonth() + 1,
              controller.signal,
            ).then((report): ReportData => ({ mode: 'monthly', report }))

    request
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
  }, [date, logout, mode, requestId, token])

  if (!user) {
    return null
  }

  const loading = state === 'loading'
  const metrics =
    state === 'success' && data
      ? data.mode === 'monthly'
        ? [
            { label: 'Creadas', value: data.report.created },
            { label: 'Completadas', value: data.report.completed },
            { label: 'Pendientes', value: data.report.pending },
            { label: 'Vencidas', value: data.report.overdue },
            { label: 'Cumplimiento', value: `${data.report.completionRate}%` },
          ]
        : data.mode === 'weekly'
          ? [
              { label: 'Completadas', value: data.report.completed },
              { label: 'Pendientes', value: data.report.pending },
              { label: 'Vencidas', value: data.report.overdue },
              { label: 'Cumplimiento', value: `${data.report.completionRate}%` },
            ]
          : [
              { label: 'Programadas', value: data.report.scheduled },
              { label: 'Completadas', value: data.report.completed },
              { label: 'Pendientes', value: data.report.pending },
              { label: 'Vencidas', value: data.report.overdue },
              { label: 'Cumplimiento', value: `${data.report.completionRate}%` },
            ]
      : []

  const days =
    state === 'success' && data && data.mode !== 'daily'
      ? data.mode === 'monthly'
        ? data.report.days
        : data.report.days
      : []

  const goals = state === 'success' && data ? data.report.goals : []
  const maxDay = days.reduce(
    (max, day) => Math.max(max, day.created, day.completed, day.due),
    0,
  )
  const periodLabel =
    state === 'success' && data
      ? data.mode === 'monthly'
        ? `${formatLong(data.report.startDate)} — ${formatLong(data.report.endDate)}`
        : data.mode === 'weekly'
          ? `Semana del ${formatLong(data.report.startDate)} al ${formatLong(data.report.endDate)}`
          : formatLong(data.report.date)
      : ''

  return (
    <div className="app-shell">
      <TopBar
        user={user}
        onLogout={logout}
        statusState={state}
        statusLabel={loading ? 'Consultando' : state === 'error' ? 'Sin respuesta' : 'Reporte listo'}
        endpoint="GET /api/v1/reports"
      />

      <main className="admin-layout">
        <section className="admin-head" aria-labelledby="reports-title">
          <div>
            <p className="eyebrow">Análisis / Reportes</p>
            <h1 className="admin-title" id="reports-title">
              Tu actividad <span>en perspectiva</span>
            </h1>
            <p className="lede">
              Revisa el pulso diario, semanal y mensual de tus tareas y metas. La semana se cuenta
              de lunes a domingo en todos los reportes.
            </p>
          </div>

          <div className="report-controls">
            <div className="report-tabs" role="tablist" aria-label="Periodo del reporte">
              {(['daily', 'weekly', 'monthly'] as Mode[]).map((option) => (
                <button
                  key={option}
                  className={`report-tab${mode === option ? ' is-active' : ''}`}
                  type="button"
                  role="tab"
                  aria-selected={mode === option}
                  onClick={() => selectMode(option)}
                >
                  {option === 'daily' ? 'Diario' : option === 'weekly' ? 'Semanal' : 'Mensual'}
                </button>
              ))}
            </div>

            <label className="admin-filter">
              <span>Fecha de referencia</span>
              <input type="date" value={date} onChange={(event) => selectDate(event.target.value)} />
            </label>

            <button className="refresh-button" type="button" onClick={reload} disabled={loading}>
              {loading ? 'Consultando…' : 'Actualizar'}
            </button>
          </div>
        </section>

        {state === 'error' && (
          <div className="state-panel" role="alert">
            <p className="state-panel__code">Error / API</p>
            <h3>No se pudo cargar el reporte</h3>
            <p>{errorMessage} Verifica que el backend esté corriendo y vuelve a intentar.</p>
            <button className="retry-button" type="button" onClick={reload}>
              Reintentar
            </button>
          </div>
        )}

        {state === 'success' && data && (
          <>
            <section className="report-period">
              <span className="eyebrow">{periodLabel}</span>
              <div className="progress-track progress-track--large">
                <span style={{ width: `${data.report.completionRate}%` }} />
              </div>
            </section>

            <section className="dash-metrics" aria-label="Métricas del reporte">
              {metrics.map((metric) => (
                <article className="dash-metric" key={metric.label}>
                  <span className="dash-metric__label">{metric.label}</span>
                  <strong>{metric.value}</strong>
                </article>
              ))}
            </section>

            {days.length > 0 && (
              <section className="admin-panel" aria-labelledby="chart-title">
                <div className="admin-panel__title">
                  <h2 id="chart-title">Actividad por día</h2>
                  <span>creadas · completadas · programadas</span>
                </div>

                <div className="report-chart" role="img" aria-label="Actividad diaria del periodo">
                  {days.map((day) => (
                    <div className="report-bar" key={day.date} title={`${day.date}: ${day.completed} completadas de ${day.due} programadas`}>
                      <div className="report-bar__stack">
                        <span
                          className="report-bar__created"
                          style={{ height: `${maxDay === 0 ? 0 : (day.created / maxDay) * 100}%` }}
                        />
                        <span
                          className="report-bar__completed"
                          style={{ height: `${maxDay === 0 ? 0 : (day.completed / maxDay) * 100}%` }}
                        />
                        <span
                          className="report-bar__due"
                          style={{ height: `${maxDay === 0 ? 0 : (day.due / maxDay) * 100}%` }}
                        />
                      </div>
                      <span className="report-bar__label">
                        {data.mode === 'monthly' ? day.date.slice(8) : formatShort(day.date)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="report-legend">
                  <span><i className="is-created" /> Creadas</span>
                  <span><i className="is-completed" /> Completadas</span>
                  <span><i className="is-due" /> Programadas</span>
                </div>
              </section>
            )}

            {data.mode === 'monthly' && data.report.categories.length > 0 && (
              <section className="admin-panel" aria-labelledby="categories-report-title">
                <div className="admin-panel__title">
                  <h2 id="categories-report-title">Categorías con más actividad</h2>
                  <span>{data.report.categories.length} categorías</span>
                </div>
                <ul className="report-categories">
                  {data.report.categories.map((category) => (
                    <li key={`${category.categoryId ?? 'none'}`}>
                      <span
                        className="category-swatch"
                        style={{ background: category.color ?? 'var(--line-strong)' }}
                        aria-hidden="true"
                      />
                      <strong>{category.name}</strong>
                      <span>
                        {category.completed}/{category.total} completadas
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="admin-panel" aria-labelledby="report-goals-title">
              <div className="admin-panel__title">
                <h2 id="report-goals-title">Metas del periodo</h2>
                <span>{goals.length} activas</span>
              </div>

              {goals.length === 0 && (
                <div className="dash-empty">
                  <p className="state-panel__code">Sin metas</p>
                  <h3>No hay metas activas para este periodo</h3>
                  <p>Crea una meta con el mismo periodo para ver su avance aquí.</p>
                </div>
              )}

              {goals.length > 0 && (
                <ul className="report-goal-list">
                  {goals.map((goal) => (
                    <GoalMini key={goal.id} goal={goal} />
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>{`Sesión ${user.role} · reportes`}</span>
      </footer>
    </div>
  )
}
