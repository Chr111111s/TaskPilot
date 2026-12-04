import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import { fetchCategories } from '../services/categories'
import {
  changeTaskStatus,
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  type TaskInput,
} from '../services/tasks'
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
type FormMode = 'create' | 'edit' | null

const PAGE_SIZE = 10

const SORT_OPTIONS = [
  { value: 'dueDate,asc', label: 'Fecha límite ↑' },
  { value: 'dueDate,desc', label: 'Fecha límite ↓' },
  { value: 'createdAt,desc', label: 'Más recientes' },
  { value: 'title,asc', label: 'Título A-Z' },
] as const

const EMPTY_FORM: TaskInput = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'MEDIUM',
  categoryId: null,
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function formatDueDate(value: string | null): string {
  if (!value) {
    return 'Sin fecha'
  }

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return 'Sin fecha'
  }

  return new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    date,
  )
}

function isOverdue(task: Task): boolean {
  if (!task.dueDate) {
    return false
  }

  if (task.status === 'COMPLETED' || task.status === 'CANCELLED') {
    return false
  }

  return task.dueDate < today()
}

export function TasksPage() {
  const { user, token, logout } = useAuth()
  const [data, setData] = useState<TaskPage | null>(null)
  const [state, setState] = useState<LoadState>('loading')
  const [loadError, setLoadError] = useState('')
  const [requestId, setRequestId] = useState(0)

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TaskPriority>('ALL')
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | number>('ALL')
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0].value)
  const [page, setPage] = useState(0)
  const [categories, setCategories] = useState<Category[]>([])

  const [formMode, setFormMode] = useState<FormMode>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [form, setForm] = useState<TaskInput>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    document.title = 'TaskPilot · Tareas'
  }, [])

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(0)
    }, 300)
    return () => window.clearTimeout(handle)
  }, [search])

  const reload = useCallback(() => {
    setLoadError('')
    setState('loading')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchCategories(token, false, controller.signal)
      .then(setCategories)
      .catch(() => {
        // La categoría es opcional; si falla, el tablero sigue funcionando sin filtros.
      })

    return () => controller.abort()
  }, [token])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchTasks(
      token,
      {
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        priority: priorityFilter === 'ALL' ? undefined : priorityFilter,
        categoryId: categoryFilter === 'ALL' ? undefined : categoryFilter,
        search: debouncedSearch || undefined,
        page,
        size: PAGE_SIZE,
        sort,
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

        setLoadError(error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
        setState('error')
      })

    return () => controller.abort()
  }, [categoryFilter, debouncedSearch, logout, page, priorityFilter, requestId, sort, statusFilter, token])

  const tasks = data?.content ?? []
  const totalElements = data?.totalElements ?? 0
  const totalPages = data?.totalPages ?? 0

  const stats = {
    total: totalElements,
    pending: tasks.filter((task) => task.status === 'PENDING').length,
    active: tasks.filter((task) => task.status === 'IN_PROGRESS').length,
    completed: tasks.filter((task) => task.status === 'COMPLETED').length,
  }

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

  function replaceTask(updated: Task) {
    setData((current) => {
      if (!current) {
        return current
      }

      return {
        ...current,
        content: current.content.map((task) => (task.id === updated.id ? updated : task)),
      }
    })
  }

  function openCreate() {
    setFormMode('create')
    setEditingTask(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
    setNotice('')
    setActionError('')
  }

  function openEdit(task: Task) {
    setFormMode('edit')
    setEditingTask(task)
    setForm({
      title: task.title,
      description: task.description ?? '',
      dueDate: task.dueDate ?? '',
      priority: task.priority,
      categoryId: task.category?.id ?? null,
    })
    setFormErrors({})
    setNotice('')
    setActionError('')
  }

  function closeForm() {
    setFormMode(null)
    setEditingTask(null)
    setFormErrors({})
  }

  function handleFormChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target

    setForm((current) => {
      if (name === 'categoryId') {
        return { ...current, categoryId: value ? Number(value) : null }
      }

      if (name === 'priority') {
        return { ...current, priority: value as TaskPriority }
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

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token || !formMode) {
      return
    }

    const title = form.title.trim()
    const description = form.description.trim()
    const errors: Record<string, string> = {}

    if (title.length < 2 || title.length > 150) {
      errors.title = 'El título debe tener entre 2 y 150 caracteres.'
    }

    if (description.length > 2000) {
      errors.description = 'La descripción no puede superar los 2000 caracteres.'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    const payload: TaskInput = {
      title,
      description,
      dueDate: form.dueDate,
      priority: form.priority,
      categoryId: form.categoryId,
    }

    setSaving(true)
    setActionError('')

    const request =
      formMode === 'create'
        ? createTask(token, payload)
        : updateTask(token, editingTask!.id, payload)

    request
      .then((saved) => {
        if (formMode === 'create') {
          setNotice(`Tarea “${saved.title}” creada.`)
          setPage(0)
          reload()
        } else {
          replaceTask(saved)
          setNotice(`Tarea “${saved.title}” actualizada.`)
        }

        closeForm()
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError) {
          setFormErrors(error.fieldErrors)
        }

        handleApiError(error, 'No se pudo guardar la tarea.')
      })
      .finally(() => setSaving(false))
  }

  function handleStatusChange(task: Task, status: TaskStatus) {
    if (!token || status === task.status) {
      return
    }

    setBusyId(task.id)
    setActionError('')
    setNotice('')

    changeTaskStatus(token, task.id, status)
      .then((updated) => {
        replaceTask(updated)
        setNotice(`“${updated.title}” ahora está ${TASK_STATUS_LABELS[updated.status].toLowerCase()}.`)
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo cambiar el estado.'))
      .finally(() => setBusyId(null))
  }

  function handleDelete(task: Task) {
    if (!token) {
      return
    }

    const confirmed = window.confirm(`¿Eliminar la tarea “${task.title}”? Esta acción no se puede deshacer.`)

    if (!confirmed) {
      return
    }

    setBusyId(task.id)
    setActionError('')
    setNotice('')

    deleteTask(token, task.id)
      .then(() => {
        setData((current) => {
          if (!current) {
            return current
          }

          return {
            ...current,
            content: current.content.filter((item) => item.id !== task.id),
            totalElements: Math.max(current.totalElements - 1, 0),
          }
        })
        setNotice(`Tarea “${task.title}” eliminada.`)

        if (tasks.length === 1 && page > 0) {
          setPage((current) => current - 1)
        } else {
          reload()
        }
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo eliminar la tarea.'))
      .finally(() => setBusyId(null))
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
        statusLabel={state === 'loading' ? 'Consultando' : state === 'error' ? 'Sin respuesta' : 'Tareas al día'}
        endpoint="GET /api/v1/tasks"
      />

      <main className="tasks-layout">
        <section className="admin-head" aria-labelledby="tasks-title">
          <div>
            <p className="eyebrow">Productividad / Tareas</p>
            <h1 className="admin-title" id="tasks-title">
              Tu <span>lista</span> de tareas
            </h1>
            <p className="lede">
              Crea, prioriza y cierra tus tareas. Cada cuenta ve únicamente su propio tablero.
            </p>
          </div>

          <dl className="admin-stats" aria-label="Resumen de tareas">
            <div>
              <dt>Total</dt>
              <dd>{state === 'loading' ? '—' : stats.total.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Pendientes</dt>
              <dd>{state === 'loading' ? '—' : stats.pending.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>En curso</dt>
              <dd>{state === 'loading' ? '—' : stats.active.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Hechas</dt>
              <dd>{state === 'loading' ? '—' : stats.completed.toString().padStart(2, '0')}</dd>
            </div>
          </dl>
        </section>

        <section className="admin-panel tasks-panel" aria-labelledby="tasks-list-title">
          <div className="admin-toolbar">
            <div className="admin-toolbar__filters">
              <label className="admin-search">
                <span>Buscar</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Título de la tarea"
                />
              </label>

              <label className="admin-filter">
                <span>Estado</span>
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value as 'ALL' | TaskStatus)
                    setPage(0)
                  }}
                >
                  <option value="ALL">Todos</option>
                  {TASK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {TASK_STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-filter">
                <span>Prioridad</span>
                <select
                  value={priorityFilter}
                  onChange={(event) => {
                    setPriorityFilter(event.target.value as 'ALL' | TaskPriority)
                    setPage(0)
                  }}
                >
                  <option value="ALL">Todas</option>
                  {TASK_PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {TASK_PRIORITY_LABELS[priority]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-filter">
                <span>Categoría</span>
                <select
                  value={categoryFilter === 'ALL' ? 'ALL' : String(categoryFilter)}
                  onChange={(event) => {
                    setCategoryFilter(event.target.value === 'ALL' ? 'ALL' : Number(event.target.value))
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

              <label className="admin-filter">
                <span>Orden</span>
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value)
                    setPage(0)
                  }}
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button className="submit-button tasks-new" type="button" onClick={openCreate}>
              <span>Nueva tarea</span>
              <span aria-hidden="true">+</span>
            </button>
          </div>

          <div className="admin-panel__title">
            <h2 id="tasks-list-title">Tareas</h2>
            <span>
              {state === 'loading'
                ? 'Sincronizando'
                : totalElements === 0
                  ? 'Sin tareas'
                  : `${totalElements} tarea${totalElements === 1 ? '' : 's'} · página ${page + 1} de ${Math.max(totalPages, 1)}`}
            </span>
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

          {formMode && (
            <form className="user-editor task-editor" onSubmit={handleFormSubmit} noValidate>
              <div className="user-editor__head">
                <div>
                  <p className="eyebrow">{formMode === 'create' ? 'Nueva tarea' : 'Editando tarea'}</p>
                  <h3>{formMode === 'create' ? '¿Qué sigue?' : editingTask?.title}</h3>
                </div>
                <button className="text-button" type="button" onClick={closeForm}>
                  Cancelar
                </button>
              </div>

              <div className="task-editor__grid">
                <div className={`register-field task-editor__title${formErrors.title ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="task-title">Título *</label>
                  </div>
                  <input
                    id="task-title"
                    name="title"
                    type="text"
                    value={form.title}
                    onChange={handleFormChange}
                    maxLength={150}
                    placeholder="Ej. Preparar el reporte semanal"
                    aria-invalid={Boolean(formErrors.title)}
                  />
                  {formErrors.title && <p className="register-field__error">{formErrors.title}</p>}
                </div>

                <div className={`register-field${formErrors.dueDate ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="task-due-date">Fecha límite</label>
                  </div>
                  <input
                    id="task-due-date"
                    name="dueDate"
                    type="date"
                    value={form.dueDate}
                    onChange={handleFormChange}
                  />
                </div>

                <div className="register-field">
                  <div className="register-field__label">
                    <label htmlFor="task-priority">Prioridad</label>
                  </div>
                  <select
                    id="task-priority"
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                  >
                    {TASK_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {TASK_PRIORITY_LABELS[priority]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="register-field">
                  <div className="register-field__label">
                    <label htmlFor="task-category">Categoría</label>
                  </div>
                  <select
                    id="task-category"
                    name="categoryId"
                    value={form.categoryId === null ? '' : String(form.categoryId)}
                    onChange={handleFormChange}
                  >
                    <option value="">Sin categoría</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`register-field task-editor__description${formErrors.description ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="task-description">Descripción</label>
                  </div>
                  <textarea
                    id="task-description"
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    rows={3}
                    maxLength={2000}
                    placeholder="Detalles opcionales"
                  />
                  {formErrors.description && (
                    <p className="register-field__error">{formErrors.description}</p>
                  )}
                </div>
              </div>

              <button className="submit-button" type="submit" disabled={saving}>
                <span>{saving ? 'Guardando…' : formMode === 'create' ? 'Crear tarea' : 'Guardar cambios'}</span>
                <span aria-hidden="true">{saving ? '··' : '→'}</span>
              </button>
            </form>
          )}

          {state === 'loading' && (
            <div className="roster-skeleton" aria-hidden="true">
              {[0, 1, 2, 3].map((item) => (
                <span key={item} />
              ))}
            </div>
          )}

          {state === 'error' && (
            <div className="state-panel" role="alert">
              <p className="state-panel__code">Error / API</p>
              <h3>No se pudieron cargar las tareas</h3>
              <p>{loadError} Verifica que el backend esté corriendo y vuelve a intentar.</p>
              <button className="retry-button" type="button" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          {state === 'success' && tasks.length === 0 && (
            <div className="state-panel" role="status">
              <p className="state-panel__code">Tablero / Vacío</p>
              <h3>{totalElements === 0 && !debouncedSearch && statusFilter === 'ALL' && priorityFilter === 'ALL' && categoryFilter === 'ALL'
                ? 'Todavía no tienes tareas'
                : 'No hay tareas que coincidan'}</h3>
              <p>
                {totalElements === 0 && !debouncedSearch && statusFilter === 'ALL' && priorityFilter === 'ALL' && categoryFilter === 'ALL'
                  ? 'Crea tu primera tarea para empezar a organizar tu día.'
                  : 'Ajusta la búsqueda o los filtros para ver otras tareas.'}
              </p>
              <button className="retry-button" type="button" onClick={openCreate}>
                Crear tarea
              </button>
            </div>
          )}

          {state === 'success' && tasks.length > 0 && (
            <ul className="task-list">
              {tasks.map((task) => {
                const isBusy = busyId === task.id
                const overdue = isOverdue(task)

                return (
                  <li className={`task-card task-card--${task.status}`} key={task.id}>
                    <div className="task-card__main">
                      <div className="task-card__headline">
                        <h3>{task.title}</h3>
                        <span className={`priority-tag priority-tag--${task.priority}`}>
                          {TASK_PRIORITY_LABELS[task.priority]}
                        </span>
                      </div>

                      {task.description && <p className="task-card__description">{task.description}</p>}

                      <div className="task-card__meta">
                        {task.category && (
                          <span
                            className="task-category"
                            style={{ borderColor: task.category.color, color: task.category.color }}
                          >
                            {task.category.name}
                          </span>
                        )}
                        <span className={overdue ? 'task-due is-overdue' : 'task-due'}>
                          {overdue ? 'Vencida · ' : 'Límite · '}
                          {formatDueDate(task.dueDate)}
                        </span>
                        {task.completedAt && (
                          <span className="task-done">
                            Completada · {formatDueDate(task.completedAt.slice(0, 10))}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="task-card__controls">
                      <select
                        className={`task-status-select task-status-select--${task.status}`}
                        value={task.status}
                        onChange={(event) =>
                          handleStatusChange(task, event.target.value as TaskStatus)
                        }
                        disabled={isBusy}
                        aria-label={`Estado de ${task.title}`}
                      >
                        {TASK_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {TASK_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>

                      <div className="task-card__actions">
                        <button
                          className="row-action"
                          type="button"
                          onClick={() => openEdit(task)}
                          disabled={isBusy}
                        >
                          Editar
                        </button>
                        <button
                          className="row-action row-action--danger"
                          type="button"
                          onClick={() => handleDelete(task)}
                          disabled={isBusy}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {state === 'success' && totalPages > 1 && (
            <nav className="task-pager" aria-label="Paginación de tareas">
              <button
                className="row-action"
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
                className="row-action"
                type="button"
                onClick={() => setPage((current) => Math.min(current + 1, totalPages - 1))}
                disabled={page >= totalPages - 1}
              >
                Siguiente
              </button>
            </nav>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>{`Sesión ${user.role} · tablero de tareas`}</span>
      </footer>
    </div>
  )
}
