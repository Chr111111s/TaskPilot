import { useCallback, useEffect, useMemo, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import { fetchCalendar } from '../services/calendar'
import type { CalendarDay } from '../types/calendar'

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function shiftMonth(month: string, delta: number) {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber - 1 + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })
    .format(new Date(year, monthNumber - 1, 1))
}

export function CalendarPage() {
  const { user, token, logout } = useAuth()
  const [month, setMonth] = useState(currentMonth)
  const [days, setDays] = useState<CalendarDay[]>([])
  const [taskCount, setTaskCount] = useState(0)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [requestId, setRequestId] = useState(0)

  useEffect(() => {
    document.title = 'TaskPilot · Calendario'
  }, [])

  const reload = useCallback(() => {
    setState('loading')
    setErrorMessage('')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    fetchCalendar(token, month, controller.signal)
      .then((result) => {
        setDays(result.days)
        setTaskCount(result.taskCount)
        setSelectedDate((current) => {
          if (current && result.days.some((day) => day.date === current)) return current
          return result.days.find((day) => day.taskCount > 0)?.date ?? null
        })
        setState('success')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        if (error instanceof ApiRequestError && error.status === 401) {
          logout()
          return
        }
        setErrorMessage(error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
        setState('error')
      })

    return () => controller.abort()
  }, [logout, month, requestId, token])

  const firstDayOffset = useMemo(() => {
    if (!days.length) return 0
    const date = new Date(`${days[0].date}T12:00:00`)
    const mondayOffset = (date.getDay() + 6) % 7
    return mondayOffset
  }, [days])

  const selected = days.find((day) => day.date === selectedDate)

  if (!user) return null

  return (
    <div className="app-shell">
      <TopBar
        user={user}
        onLogout={logout}
        statusState={state}
        statusLabel={state === 'loading' ? 'Consultando' : state === 'error' ? 'Sin respuesta' : 'Calendario al día'}
        endpoint="GET /api/v1/calendar"
      />

      <main className="admin-layout">
        <section className="admin-head" aria-labelledby="calendar-title">
          <div>
            <p className="eyebrow">Planificación / Calendario</p>
            <h1 className="admin-title" id="calendar-title">Tareas por <span>fecha</span></h1>
            <p className="lede">Consulta las tareas que vencen en cada día del mes seleccionado.</p>
          </div>
          <dl className="admin-stats">
            <div><dt>Tareas del mes</dt><dd>{state === 'loading' ? '—' : taskCount.toString().padStart(2, '0')}</dd></div>
            <div><dt>Mes</dt><dd>{monthLabel(month)}</dd></div>
          </dl>
        </section>

        <section className="admin-panel calendar-panel">
          <div className="calendar-toolbar">
            <button className="refresh-button" type="button" onClick={() => { setState('loading'); setMonth((current) => shiftMonth(current, -1)) }}>Anterior</button>
            <h2>{monthLabel(month)}</h2>
            <button className="refresh-button" type="button" onClick={() => { setState('loading'); setMonth((current) => shiftMonth(current, 1)) }}>Siguiente</button>
          </div>

          {state === 'error' && (
            <div className="state-panel" role="alert">
              <p className="state-panel__code">Error / API</p>
              <h3>No se pudo cargar el calendario</h3>
              <p>{errorMessage}</p>
              <button className="retry-button" type="button" onClick={reload}>Reintentar</button>
            </div>
          )}

          {state === 'loading' && <div className="roster-skeleton" aria-hidden="true"><span /><span /><span /></div>}

          {state === 'success' && (
            <div className="calendar-layout">
              <div>
                <div className="calendar-weekdays" aria-hidden="true">
                  {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((name) => <span key={name}>{name}</span>)}
                </div>
                <div className="calendar-grid">
                  {Array.from({ length: firstDayOffset }).map((_, index) => <span className="calendar-cell calendar-cell--empty" key={`empty-${index}`} />)}
                  {days.map((day) => {
                    const dateNumber = Number(day.date.slice(-2))
                    return (
                      <button
                        type="button"
                        className={`calendar-cell${selectedDate === day.date ? ' is-selected' : ''}${day.taskCount ? ' has-tasks' : ''}`}
                        key={day.date}
                        onClick={() => setSelectedDate(day.date)}
                        aria-label={`${day.date}, ${day.taskCount} tareas`}
                      >
                        <strong>{dateNumber}</strong>
                        {day.taskCount > 0 && <span>{day.taskCount}</span>}
                      </button>
                    )
                  })}
                </div>
              </div>

              <aside className="calendar-day">
                <p className="eyebrow">Tareas / Día</p>
                <h3>{selected ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long' }).format(new Date(`${selected.date}T12:00:00`)) : 'Sin selección'}</h3>
                {!selected || selected.tasks.length === 0 ? (
                  <p className="calendar-day__empty">No hay tareas venciendo en esta fecha.</p>
                ) : (
                  <ul>
                    {selected.tasks.map((task) => (
                      <li key={task.id}>
                        <span className={`calendar-priority calendar-priority--${task.priority}`} />
                        <div><strong>{task.title}</strong><span>{task.status}</span></div>
                      </li>
                    ))}
                  </ul>
                )}
              </aside>
            </div>
          )}
        </section>
      </main>

      <footer className="page-footer"><span>TaskPilot Personal</span><span>{`Sesión ${user.role} · calendario`}</span></footer>
    </div>
  )
}
