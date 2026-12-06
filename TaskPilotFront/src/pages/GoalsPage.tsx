import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import {
  associateTask,
  changeGoalStatus,
  createGoal,
  deleteGoal,
  dissociateTask,
  fetchGoals,
  updateGoal,
} from '../services/goals'
import { createTask, fetchTasks } from '../services/tasks'
import {
  GOAL_PERIOD_LABELS,
  GOAL_PERIODS,
  GOAL_STATUS_LABELS,
  GOAL_STATUSES,
  type Goal,
  type GoalInput,
  type GoalPeriod,
  type GoalStatus,
} from '../types/goal'
import { TASK_STATUS_LABELS, type Task, type TaskPriority } from '../types/task'

type LoadState = 'loading' | 'success' | 'error'

interface EditorState {
  goal: Goal | null
}

function toDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function rangeFor(period: GoalPeriod): { startDate: string; endDate: string } {
  const today = new Date()
  today.setHours(12, 0, 0, 0)

  if (period === 'DAILY') {
    const value = toDateInput(today)
    return { startDate: value, endDate: value }
  }

  if (period === 'WEEKLY') {
    const day = today.getDay()
    const offset = day === 0 ? -6 : 1 - day
    const start = new Date(today)
    start.setDate(today.getDate() + offset)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return { startDate: toDateInput(start), endDate: toDateInput(end) }
  }

  const start = new Date(today.getFullYear(), today.getMonth(), 1)
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  return { startDate: toDateInput(start), endDate: toDateInput(end) }
}

function emptyForm(period: GoalPeriod = 'WEEKLY'): GoalInput {
  return {
    title: '',
    description: '',
    periodType: period,
    ...rangeFor(period),
  }
}

function formatDate(value: string): string {
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short' }).format(date)
}

export function GoalsPage() {
  const { user, token, logout } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [state, setState] = useState<LoadState>('loading')
  const [loadError, setLoadError] = useState('')
  const [requestId, setRequestId] = useState(0)
  const [filterPeriod, setFilterPeriod] = useState<'ALL' | GoalPeriod>('ALL')
  const [filterStatus, setFilterStatus] = useState<'ALL' | GoalStatus>('ALL')
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [form, setForm] = useState<GoalInput>(emptyForm())
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [taskSelection, setTaskSelection] = useState<Record<number, number | ''>>({})
  const [taskComposerGoalId, setTaskComposerGoalId] = useState<number | null>(null)
  const [goalTaskTitle, setGoalTaskTitle] = useState('')
  const [goalTaskDueDate, setGoalTaskDueDate] = useState('')
  const [goalTaskPriority, setGoalTaskPriority] = useState<TaskPriority>('MEDIUM')
  const [goalTaskError, setGoalTaskError] = useState('')
  const [creatingGoalTask, setCreatingGoalTask] = useState(false)
  const [unlinkedTask, setUnlinkedTask] = useState<{ goalId: number; taskId: number; title: string } | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  const reload = useCallback(() => {
    setLoadError('')
    setState('loading')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    document.title = 'TaskPilot · Metas'
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    Promise.all([
      fetchGoals(token, {}, controller.signal),
      fetchTasks(
        token,
        { page: 0, size: 100, sort: 'dueDate,asc' },
        controller.signal,
      ),
    ])
      .then(([goalList, taskPage]) => {
        setGoals(goalList)
        setTasks(taskPage.content)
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

        setLoadError(error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
        setState('error')
      })

    return () => controller.abort()
  }, [logout, requestId, token])

  const visibleGoals = useMemo(
    () =>
      goals.filter((goal) => {
        if (filterPeriod !== 'ALL' && goal.periodType !== filterPeriod) {
          return false
        }

        if (filterStatus !== 'ALL' && goal.status !== filterStatus) {
          return false
        }

        return true
      }),
    [filterPeriod, filterStatus, goals],
  )

  const summary = useMemo(
    () => ({
      active: goals.filter((goal) => goal.status === 'ACTIVE').length,
      completed: goals.filter((goal) => goal.status === 'COMPLETED').length,
      average:
        goals.length === 0
          ? 0
          : Math.round(goals.reduce((total, goal) => total + goal.progress, 0) / goals.length),
    }),
    [goals],
  )

  function handleApiError(error: unknown, fallback: string) {
    if (error instanceof ApiRequestError) {
      if (error.status === 401) {
        logout()
        return
      }

      setActionError(error.message)
      return
    }

    setActionError(error instanceof Error ? error.message : fallback)
  }

  function replaceGoal(updated: Goal) {
    setGoals((current) => current.map((goal) => (goal.id === updated.id ? updated : goal)))
  }

  function openCreate() {
    setEditor({ goal: null })
    setForm(emptyForm(filterPeriod === 'ALL' ? 'WEEKLY' : filterPeriod))
    setFormErrors({})
    setNotice('')
    setActionError('')
  }

  function openEdit(goal: Goal) {
    setEditor({ goal })
    setForm({
      title: goal.title,
      description: goal.description ?? '',
      periodType: goal.periodType,
      startDate: goal.startDate,
      endDate: goal.endDate,
    })
    setFormErrors({})
    setNotice('')
    setActionError('')
  }

  function closeEditor() {
    setEditor(null)
    setFormErrors({})
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target

    setForm((current) => {
      if (name === 'periodType') {
        const period = value as GoalPeriod
        return { ...current, periodType: period, ...rangeFor(period) }
      }

      return { ...current, [name]: value }
    })

    setFormErrors((current) => {
      if (!current[name]) {
        return current
      }

      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token || !editor) {
      return
    }

    const title = form.title.trim()
    const description = form.description.trim()
    const errors: Record<string, string> = {}

    if (title.length < 2 || title.length > 150) {
      errors.title = 'El título debe tener entre 2 y 150 caracteres.'
    }

    if (description.length > 1000) {
      errors.description = 'La descripción no puede superar los 1000 caracteres.'
    }

    if (!form.startDate || !form.endDate) {
      errors.startDate = 'Define el periodo de la meta.'
    } else if (form.startDate > form.endDate) {
      errors.endDate = 'La fecha de inicio no puede ser posterior a la de fin.'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    const input: GoalInput = { ...form, title, description }
    const request = editor.goal
      ? updateGoal(token, editor.goal.id, input)
      : createGoal(token, input)

    setSaving(true)
    setActionError('')

    request
      .then((saved) => {
        setGoals((current) => {
          const exists = current.some((goal) => goal.id === saved.id)
          return exists
            ? current.map((goal) => (goal.id === saved.id ? saved : goal))
            : [...current, saved]
        })
        setNotice(editor.goal ? `Meta “${saved.title}” actualizada.` : `Meta “${saved.title}” creada.`)
        if (!editor.goal) {
          setFilterStatus('ALL')
          setTaskComposerGoalId(saved.id)
          setGoalTaskTitle('')
          setGoalTaskDueDate('')
          setGoalTaskPriority('MEDIUM')
        }
        setEditor(null)
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError) {
          setFormErrors(error.fieldErrors)
        }

        handleApiError(error, 'No se pudo guardar la meta.')
      })
      .finally(() => setSaving(false))
  }

  function handleStatus(goal: Goal, status: GoalStatus) {
    if (!token) {
      return
    }

    setBusyId(goal.id)
    setActionError('')
    setNotice('')

    changeGoalStatus(token, goal.id, status)
      .then((updated) => {
        replaceGoal(updated)
        setNotice(`Meta “${updated.title}” ahora está ${GOAL_STATUS_LABELS[status].toLowerCase()}.`)
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo cambiar el estado.'))
      .finally(() => setBusyId(null))
  }

  function handleDelete(goal: Goal) {
    if (!token) {
      return
    }

    if (!window.confirm(`¿Eliminar la meta “${goal.title}”? Las tareas no se eliminarán.`)) {
      return
    }

    setBusyId(goal.id)
    setActionError('')
    setNotice('')

    deleteGoal(token, goal.id)
      .then(() => {
        setGoals((current) => current.filter((item) => item.id !== goal.id))
        setNotice(`Meta “${goal.title}” eliminada.`)
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo eliminar la meta.'))
      .finally(() => setBusyId(null))
  }

  function handleAssociate(goal: Goal) {
    const taskId = taskSelection[goal.id]

    if (!token || !taskId) {
      return
    }

    setBusyId(goal.id)
    setActionError('')
    setNotice('')

    associateTask(token, goal.id, taskId)
      .then((updated) => {
        replaceGoal(updated)
        setTaskSelection((current) => ({ ...current, [goal.id]: '' }))
        setNotice('Tarea asociada a la meta.')
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo asociar la tarea.'))
      .finally(() => setBusyId(null))
  }

  function handleDissociate(goal: Goal, taskId: number) {
    if (!token) {
      return
    }

    setBusyId(goal.id)
    setActionError('')
    setNotice('')

    dissociateTask(token, goal.id, taskId)
      .then((updated) => {
        replaceGoal(updated)
        setNotice('Tarea desasociada de la meta.')
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo desasociar la tarea.'))
      .finally(() => setBusyId(null))
  }

  function openTaskComposer(goalId: number) {
    setTaskComposerGoalId(goalId)
    setGoalTaskTitle('')
    setGoalTaskDueDate('')
    setGoalTaskPriority('MEDIUM')
    setGoalTaskError('')
    setUnlinkedTask(null)
  }

  async function handleCreateGoalTask(goal: Goal) {
    const title = goalTaskTitle.trim()
    if (!token || title.length < 2) {
      setGoalTaskError('Escribe un nombre de al menos 2 caracteres.')
      return
    }

    setCreatingGoalTask(true)
    setGoalTaskError('')
    setActionError('')

    let task: Task
    try {
      task = await createTask(token, {
        title,
        description: '',
        dueDate: goalTaskDueDate,
        priority: goalTaskPriority,
        categoryId: null,
      })
      setTasks((current) => [task, ...current])
    } catch (error: unknown) {
      handleApiError(error, 'No se pudo crear la tarea.')
      setCreatingGoalTask(false)
      return
    }

    try {
      const updated = await associateTask(token, goal.id, task.id)
      replaceGoal(updated)
      setTaskComposerGoalId(null)
      setGoalTaskTitle('')
      setNotice(`Tarea “${task.title}” agregada a “${goal.title}”.`)
    } catch (error: unknown) {
      if (error instanceof ApiRequestError && error.status === 401) {
        logout()
      } else {
        setUnlinkedTask({ goalId: goal.id, taskId: task.id, title: task.title })
        setGoalTaskError('La tarea se creó, pero no se pudo vincular. Puedes intentarlo de nuevo.')
      }
    } finally {
      setCreatingGoalTask(false)
    }
  }

  async function retryLinkGoalTask() {
    if (!token || !unlinkedTask) {
      return
    }

    setCreatingGoalTask(true)
    setGoalTaskError('')
    try {
      const updated = await associateTask(token, unlinkedTask.goalId, unlinkedTask.taskId)
      replaceGoal(updated)
      setNotice(`Tarea “${unlinkedTask.title}” vinculada a la meta.`)
      setUnlinkedTask(null)
      setTaskComposerGoalId(null)
    } catch (error: unknown) {
      handleApiError(error, 'No se pudo vincular la tarea. Inténtalo de nuevo.')
    } finally {
      setCreatingGoalTask(false)
    }
  }

  if (!user) {
    return null
  }

  return (
    <div className="app-shell">
      <TopBar
        user={user}
        onLogout={logout}
        statusState={state}
        statusLabel={state === 'loading' ? 'Consultando' : state === 'error' ? 'Sin respuesta' : 'Metas al día'}
      />

      <main className="admin-layout">
        <section className="admin-head" aria-labelledby="goals-page-title">
          <div>
            <p className="eyebrow">Organiza lo que quieres lograr</p>
            <h1 className="admin-title" id="goals-page-title">
              Metas <span>por periodo</span>
            </h1>
            <p className="lede">
              Elige un objetivo y conviértelo en pasos concretos. Puedes agregar tareas aquí o
              crearlas por separado cuando lo necesites.
            </p>
          </div>

          <dl className="admin-stats admin-stats--three" aria-label="Resumen de metas">
            <div>
              <dt>Activas</dt>
              <dd>{state === 'loading' ? '—' : summary.active.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Completadas</dt>
              <dd>{state === 'loading' ? '—' : summary.completed.toString().padStart(2, '0')}</dd>
            </div>
            <div className="category-stat-wide">
              <dt>Avance</dt>
              <dd>{state === 'loading' ? '—' : `${summary.average}%`}</dd>
            </div>
          </dl>
        </section>

        <section className="admin-panel" aria-labelledby="goals-list-title">
          <div className="admin-toolbar">
            <label className="admin-filter">
              <span>Periodo</span>
              <select
                value={filterPeriod}
                onChange={(event) => setFilterPeriod(event.target.value as 'ALL' | GoalPeriod)}
              >
                <option value="ALL">Todos</option>
                {GOAL_PERIODS.map((period) => (
                  <option key={period} value={period}>
                    {GOAL_PERIOD_LABELS[period]}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-filter">
              <span>Estado</span>
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value as 'ALL' | GoalStatus)}
              >
                <option value="ALL">Todos</option>
                {GOAL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {GOAL_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>

            <button className="submit-button tasks-new" type="button" onClick={openCreate}>
              <span>Crear una meta</span>
              <span aria-hidden="true">+</span>
            </button>
          </div>

          <div className="admin-panel__title">
            <h2 id="goals-list-title">Mis metas</h2>
            <span>{state === 'loading' ? 'Sincronizando' : `${visibleGoals.length} visibles`}</span>
          </div>

          {notice && (
            <div className="form-success" role="status">
              <strong>Listo.</strong>
              <span>{notice}</span>
            </div>
          )}

          {actionError && (
            <div className="form-alert" role="alert">
              <strong>No se pudo completar la acción.</strong>
              <span>{actionError}</span>
            </div>
          )}

          {editor && (
            <form className="user-editor goal-editor" onSubmit={handleSubmit} noValidate>
              <div className="user-editor__head">
                <div>
                  <p className="eyebrow">{editor.goal ? 'Editar meta' : 'Nueva meta'}</p>
                  <h3>{editor.goal?.title ?? '¿Qué quieres lograr?'}</h3>
                </div>
                <button className="text-button" type="button" onClick={closeEditor}>
                  Cancelar
                </button>
              </div>

              <div className="goal-editor__grid">
                <div className={`register-field${formErrors.title ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="goal-title">Nombre de la meta *</label>
                  </div>
                  <input
                    id="goal-title"
                    name="title"
                    type="text"
                    value={form.title}
                    onChange={handleChange}
                    maxLength={150}
                    aria-invalid={Boolean(formErrors.title)}
                  />
                  {formErrors.title && <p className="register-field__error">{formErrors.title}</p>}
                </div>

                <div className="register-field">
                  <div className="register-field__label">
                    <label htmlFor="goal-period">¿En cuánto tiempo?</label>
                  </div>
                  <select
                    id="goal-period"
                    name="periodType"
                    value={form.periodType}
                    onChange={handleChange}
                  >
                    {GOAL_PERIODS.map((period) => (
                      <option key={period} value={period}>
                        {GOAL_PERIOD_LABELS[period]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`register-field${formErrors.startDate ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="goal-start">Empieza</label>
                  </div>
                  <input
                    id="goal-start"
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleChange}
                  />
                </div>

                <div className={`register-field${formErrors.endDate ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="goal-end">Fecha objetivo</label>
                  </div>
                  <input
                    id="goal-end"
                    name="endDate"
                    type="date"
                    value={form.endDate}
                    onChange={handleChange}
                  />
                  {formErrors.endDate && <p className="register-field__error">{formErrors.endDate}</p>}
                </div>

                <div className={`register-field goal-editor__description${formErrors.description ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="goal-description">Detalles (opcional)</label>
                  </div>
                  <textarea
                    id="goal-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    maxLength={1000}
                    placeholder="Describe brevemente qué significa completar esta meta"
                  />
                  {formErrors.description && (
                    <p className="register-field__error">{formErrors.description}</p>
                  )}
                </div>
              </div>

              <button className="submit-button" type="submit" disabled={saving}>
                <span>{saving ? 'Guardando…' : editor.goal ? 'Guardar cambios' : 'Crear meta y continuar'}</span>
                <span aria-hidden="true">{saving ? '··' : '→'}</span>
              </button>
            </form>
          )}

          {state === 'loading' && (
            <div className="roster-skeleton" aria-hidden="true">
              {[0, 1, 2].map((item) => (
                <span key={item} />
              ))}
            </div>
          )}

          {state === 'error' && (
            <div className="state-panel" role="alert">
              <p className="state-panel__code">Error / API</p>
              <h3>No se pudieron cargar las metas</h3>
              <p>{loadError} Verifica que el backend esté corriendo y vuelve a intentar.</p>
              <button className="retry-button" type="button" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          {state === 'success' && visibleGoals.length === 0 && (
            <div className="state-panel" role="status">
              <p className="state-panel__code">Metas / Vacío</p>
              <h3>No hay metas que coincidan</h3>
              <p>Crea una meta o ajusta los filtros de periodo y estado.</p>
              <button className="retry-button" type="button" onClick={openCreate}>
                Crear meta
              </button>
            </div>
          )}

          {state === 'success' && visibleGoals.length > 0 && (
            <ul className="goal-list">
              {visibleGoals.map((goal) => {
                const associatedIds = new Set(goal.tasks.map((task) => task.id))
                const availableTasks = tasks.filter((task) => !associatedIds.has(task.id))
                const busy = busyId === goal.id

                return (
                  <li className="goal-card" key={goal.id}>
                    <div className="goal-card__head">
                      <div>
                        <div className="goal-card__badges">
                          <span className="category-scope">{GOAL_PERIOD_LABELS[goal.periodType]}</span>
                          <span className={`status-chip status-chip--goal-${goal.status}`}>
                            <span />
                            {GOAL_STATUS_LABELS[goal.status]}
                          </span>
                          {goal.overdue && <span className="status-chip status-chip--off"><span />Vencida</span>}
                        </div>
                        <h3>{goal.title}</h3>
                        <p className="goal-card__dates">
                          {formatDate(goal.startDate)} — {formatDate(goal.endDate)}
                        </p>
                      </div>
                      <div className="goal-card__actions">
                        <button className="row-action" type="button" onClick={() => openEdit(goal)} disabled={busy}>
                          Editar
                        </button>
                        <button
                          className="row-action row-action--danger"
                          type="button"
                          onClick={() => handleDelete(goal)}
                          disabled={busy}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>

                    {goal.description && <p className="goal-card__description">{goal.description}</p>}

                    <div className="goal-card__progress">
                      <div className="progress-track">
                        <span style={{ width: `${goal.progress}%` }} />
                      </div>
                      <span>{goal.totalTasks === 0 ? 'Sin tareas todavía' : `${goal.progress}%`}</span>
                    </div>

                    <div className="goal-card__status">
                      {GOAL_STATUSES.filter((status) => status !== goal.status).map((status) => (
                        <button
                          key={status}
                          className="text-button"
                          type="button"
                          onClick={() => handleStatus(goal, status)}
                          disabled={busy}
                        >
                          {status === 'COMPLETED' ? 'Completar' : status === 'ACTIVE' ? 'Reactivar' : `Marcar ${GOAL_STATUS_LABELS[status].toLowerCase()}`}
                        </button>
                      ))}
                    </div>

                    <div className="goal-tasks">
                      <div className="goal-tasks__head">
                        <h4>Pasos para lograrlo</h4>
                        <span>
                          {goal.totalTasks === 0
                            ? 'Aún sin pasos'
                            : `${goal.completedTasks} de ${goal.totalTasks} completadas`}
                        </span>
                      </div>

                      {goal.tasks.length === 0 && (
                        <p className="goal-tasks__empty">
                          Divide tu meta en tareas pequeñas. Al completarlas, verás avanzar esta meta.
                        </p>
                      )}

                      {goal.tasks.length > 0 && (
                        <ul className="goal-tasks__list">
                          {goal.tasks.map((task) => (
                            <li key={task.id}>
                              <span className={`goal-task-dot goal-task-dot--${task.status}`} aria-hidden="true" />
                              <div>
                                <strong>{task.title}</strong>
                                <span>
                                  {TASK_STATUS_LABELS[task.status]}
                                  {task.dueDate ? ` · ${formatDate(task.dueDate)}` : ''}
                                </span>
                              </div>
                              <button
                                className="text-button"
                                type="button"
                                onClick={() => handleDissociate(goal, task.id)}
                                disabled={busy}
                              >
                                Quitar
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}

                      {taskComposerGoalId === goal.id ? (
                        <form
                          className="goal-task-composer"
                          onSubmit={(event) => {
                            event.preventDefault()
                            void handleCreateGoalTask(goal)
                          }}
                        >
                          <label className="goal-task-composer__title">
                            <span>Nombre de la tarea</span>
                            <input
                              autoFocus
                              value={goalTaskTitle}
                              onChange={(event) => setGoalTaskTitle(event.target.value)}
                              placeholder="Ej. Leer el primer capítulo"
                              maxLength={150}
                              disabled={creatingGoalTask}
                            />
                          </label>
                          <label>
                            <span>Fecha límite (opcional)</span>
                            <input
                              type="date"
                              value={goalTaskDueDate}
                              onChange={(event) => setGoalTaskDueDate(event.target.value)}
                              disabled={creatingGoalTask}
                            />
                          </label>
                          <label>
                            <span>Prioridad</span>
                            <select
                              value={goalTaskPriority}
                              onChange={(event) => setGoalTaskPriority(event.target.value as TaskPriority)}
                              disabled={creatingGoalTask}
                            >
                              <option value="LOW">Baja</option>
                              <option value="MEDIUM">Media</option>
                              <option value="HIGH">Alta</option>
                            </select>
                          </label>
                          <div className="goal-task-composer__actions">
                            <button
                              className="submit-button"
                              type="submit"
                              disabled={creatingGoalTask || unlinkedTask?.goalId === goal.id}
                            >
                              <span>
                                {creatingGoalTask
                                  ? 'Guardando…'
                                  : unlinkedTask?.goalId === goal.id
                                    ? 'Tarea creada'
                                    : 'Crear y agregar a esta meta'}
                              </span>
                              <span aria-hidden="true">→</span>
                            </button>
                            <button
                              className="text-button"
                              type="button"
                              onClick={() => {
                                setTaskComposerGoalId(null)
                                setGoalTaskError('')
                              }}
                              disabled={creatingGoalTask}
                            >
                              Cancelar
                            </button>
                          </div>
                          {goalTaskError && (
                            <p className="goal-task-composer__error" role="alert">{goalTaskError}</p>
                          )}
                          {unlinkedTask && unlinkedTask.goalId === goal.id && (
                            <button
                              className="row-action"
                              type="button"
                              onClick={() => void retryLinkGoalTask()}
                              disabled={creatingGoalTask}
                            >
                              Reintentar agregar a la meta
                            </button>
                          )}
                        </form>
                      ) : (
                        <button
                          className="goal-add-task"
                          type="button"
                          onClick={() => openTaskComposer(goal.id)}
                        >
                          <span aria-hidden="true">+</span> Agregar una tarea a esta meta
                        </button>
                      )}

                      <details className="goal-existing-task">
                        <summary>¿Ya tienes una tarea creada?</summary>
                        <div className="goal-associate">
                          <select
                            aria-label={`Tarea para agregar a ${goal.title}`}
                            value={taskSelection[goal.id] ?? ''}
                            onChange={(event) =>
                              setTaskSelection((current) => ({
                                ...current,
                                [goal.id]: event.target.value ? Number(event.target.value) : '',
                              }))
                            }
                            disabled={busy || availableTasks.length === 0}
                          >
                            <option value="">
                              {availableTasks.length === 0 ? 'No hay otras tareas disponibles' : 'Elige una tarea'}
                            </option>
                            {availableTasks.map((task) => (
                              <option key={task.id} value={task.id}>
                                {task.title}
                              </option>
                            ))}
                          </select>
                          <button
                            className="row-action"
                            type="button"
                            onClick={() => handleAssociate(goal)}
                            disabled={busy || !taskSelection[goal.id]}
                          >
                            Agregar tarea
                          </button>
                        </div>
                      </details>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>Metas personales</span>
      </footer>
    </div>
  )
}
