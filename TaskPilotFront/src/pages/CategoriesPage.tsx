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
  createCategory,
  createGlobalCategory,
  deactivateGlobalCategory,
  deleteCategory,
  fetchCategories,
  updateCategory,
  updateGlobalCategory,
} from '../services/categories'
import { CATEGORY_COLORS, type Category, type CategoryInput } from '../types/category'

type LoadState = 'loading' | 'success' | 'error'
type Scope = 'personal' | 'global'

interface EditorState {
  scope: Scope
  category: Category | null
}

const EMPTY_FORM: CategoryInput = {
  name: '',
  description: '',
  color: CATEGORY_COLORS[0],
}

export function CategoriesPage() {
  const { user, token, logout } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [state, setState] = useState<LoadState>('loading')
  const [loadError, setLoadError] = useState('')
  const [requestId, setRequestId] = useState(0)
  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [form, setForm] = useState<CategoryInput>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  const isSuperAdmin = user?.role === 'SUPERADMIN'

  const reload = useCallback(() => {
    setLoadError('')
    setState('loading')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    document.title = 'TaskPilot · Categorías'
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchCategories(token, true, controller.signal)
      .then((data) => {
        setCategories(data)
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

  const personal = useMemo(
    () =>
      categories.filter((category) => {
        if (category.global) {
          return false
        }

        const term = search.trim().toLowerCase()
        return term.length === 0 || category.name.toLowerCase().includes(term)
      }),
    [categories, search],
  )

  const global = useMemo(
    () =>
      categories.filter((category) => {
        if (!category.global) {
          return false
        }

        const term = search.trim().toLowerCase()
        return term.length === 0 || category.name.toLowerCase().includes(term)
      }),
    [categories, search],
  )

  const stats = useMemo(
    () => ({
      personal: categories.filter((category) => !category.global).length,
      global: categories.filter((category) => category.global && category.active).length,
      active:
        categories.filter((category) => !category.global && category.active).length +
        categories.filter((category) => category.global && category.active).length,
    }),
    [categories],
  )

  function replaceCategory(updated: Category) {
    setCategories((current) =>
      current.map((category) => (category.id === updated.id ? updated : category)),
    )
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

  function openCreate(scope: Scope) {
    setEditor({ scope, category: null })
    setForm({ ...EMPTY_FORM, color: CATEGORY_COLORS[0] })
    setFormErrors({})
    setNotice('')
    setActionError('')
  }

  function openEdit(category: Category) {
    setEditor({ scope: category.global ? 'global' : 'personal', category })
    setForm({
      name: category.name,
      description: category.description ?? '',
      color: category.color,
    })
    setFormErrors({})
    setNotice('')
    setActionError('')
  }

  function closeEditor() {
    setEditor(null)
    setFormErrors({})
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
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

    const name = form.name.trim()
    const description = form.description.trim()
    const errors: Record<string, string> = {}

    if (name.length < 2 || name.length > 60) {
      errors.name = 'El nombre debe tener entre 2 y 60 caracteres.'
    }

    if (description.length > 255) {
      errors.description = 'La descripción no puede superar los 255 caracteres.'
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(form.color)) {
      errors.color = 'Selecciona un color válido.'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    const input: CategoryInput = { name, description, color: form.color }
    const request = editor.category
      ? editor.scope === 'global'
        ? updateGlobalCategory(token, editor.category.id, input)
        : updateCategory(token, editor.category.id, input)
      : editor.scope === 'global'
        ? createGlobalCategory(token, input)
        : createCategory(token, input)

    setSaving(true)
    setActionError('')

    request
      .then((saved) => {
        setCategories((current) => {
          const exists = current.some((category) => category.id === saved.id)
          return exists
            ? current.map((category) => (category.id === saved.id ? saved : category))
            : [...current, saved]
        })
        setNotice(
          editor.category
            ? `Categoría “${saved.name}” actualizada.`
            : `Categoría “${saved.name}” creada.`,
        )
        setEditor(null)
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError) {
          setFormErrors(error.fieldErrors)
        }

        handleApiError(error, 'No se pudo guardar la categoría.')
      })
      .finally(() => setSaving(false))
  }

  function handleDelete(category: Category) {
    if (!token) {
      return
    }

    const confirmed = window.confirm(
      `¿Eliminar la categoría “${category.name}”? Las tareas asociadas quedarán sin categoría.`,
    )

    if (!confirmed) {
      return
    }

    setBusyId(category.id)
    setActionError('')
    setNotice('')

    deleteCategory(token, category.id)
      .then(() => {
        setCategories((current) => current.filter((item) => item.id !== category.id))
        setNotice(`Categoría “${category.name}” eliminada.`)
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo eliminar la categoría.'))
      .finally(() => setBusyId(null))
  }

  function handleDeactivate(category: Category) {
    if (!token) {
      return
    }

    const confirmed = window.confirm(
      `¿Desactivar la categoría global “${category.name}”? Dejará de ofrecerse para nuevas tareas.`,
    )

    if (!confirmed) {
      return
    }

    setBusyId(category.id)
    setActionError('')
    setNotice('')

    deactivateGlobalCategory(token, category.id)
      .then((updated) => {
        replaceCategory(updated)
        setNotice(`Categoría global “${updated.name}” desactivada.`)
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo desactivar la categoría.'))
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
        statusLabel={state === 'loading' ? 'Consultando' : state === 'error' ? 'Sin respuesta' : 'Catálogo al día'}
        endpoint="GET /api/v1/categories"
      />

      <main className="admin-layout">
        <section className="admin-head" aria-labelledby="categories-title">
          <div>
            <p className="eyebrow">Organización / Categorías</p>
            <h1 className="admin-title" id="categories-title">
              Categorías <span>de tareas</span>
            </h1>
            <p className="lede">
              Crea categorías personales para ordenar tu tablero. El catálogo global lo administra
              un SUPERADMIN y está disponible para todas las cuentas.
            </p>
          </div>

          <dl className="admin-stats admin-stats--three" aria-label="Resumen de categorías">
            <div>
              <dt>Personales</dt>
              <dd>{state === 'loading' ? '—' : stats.personal.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Globales</dt>
              <dd>{state === 'loading' ? '—' : stats.global.toString().padStart(2, '0')}</dd>
            </div>
            <div className="category-stat-wide">
              <dt>Activas</dt>
              <dd>{state === 'loading' ? '—' : stats.active.toString().padStart(2, '0')}</dd>
            </div>
          </dl>
        </section>

        <section className="admin-panel" aria-labelledby="personal-categories-title">
          <div className="admin-toolbar">
            <label className="admin-search">
              <span>Buscar</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Nombre de la categoría"
              />
            </label>

            <button className="submit-button tasks-new" type="button" onClick={() => openCreate('personal')}>
              <span>Nueva categoría</span>
              <span aria-hidden="true">+</span>
            </button>
          </div>

          <div className="admin-panel__title">
            <h2 id="personal-categories-title">Mis categorías</h2>
            <span>{state === 'loading' ? 'Sincronizando' : `${personal.length} personales`}</span>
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
            <form className="user-editor category-editor" onSubmit={handleSubmit} noValidate>
              <div className="user-editor__head">
                <div>
                  <p className="eyebrow">
                    {editor.category ? 'Editando categoría' : 'Nueva categoría'}{' '}
                    {editor.scope === 'global' ? 'global' : 'personal'}
                  </p>
                  <h3>{editor.category?.name ?? 'Define nombre y color'}</h3>
                </div>
                <button className="text-button" type="button" onClick={closeEditor}>
                  Cancelar
                </button>
              </div>

              <div className="category-editor__grid">
                <div className={`register-field${formErrors.name ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="category-name">Nombre *</label>
                  </div>
                  <input
                    id="category-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={60}
                    aria-invalid={Boolean(formErrors.name)}
                  />
                  {formErrors.name && <p className="register-field__error">{formErrors.name}</p>}
                </div>

                <div className="register-field">
                  <div className="register-field__label">
                    <label htmlFor="category-color">Color</label>
                  </div>
                  <div className="category-color-field">
                    <input
                      id="category-color"
                      name="color"
                      type="color"
                      value={form.color}
                      onChange={handleChange}
                      aria-invalid={Boolean(formErrors.color)}
                    />
                    <span>{form.color.toUpperCase()}</span>
                  </div>
                  {formErrors.color && <p className="register-field__error">{formErrors.color}</p>}
                </div>

                <div className={`register-field category-editor__description${formErrors.description ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="category-description">Descripción</label>
                  </div>
                  <textarea
                    id="category-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={2}
                    maxLength={255}
                    placeholder="Para qué usarás esta categoría"
                  />
                  {formErrors.description && (
                    <p className="register-field__error">{formErrors.description}</p>
                  )}
                </div>
              </div>

              <button className="submit-button" type="submit" disabled={saving}>
                <span>{saving ? 'Guardando…' : editor.category ? 'Guardar cambios' : 'Crear categoría'}</span>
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
              <h3>No se pudieron cargar las categorías</h3>
              <p>{loadError} Verifica que el backend esté corriendo y vuelve a intentar.</p>
              <button className="retry-button" type="button" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          {state === 'success' && personal.length === 0 && (
            <div className="state-panel" role="status">
              <p className="state-panel__code">Categorías / Vacío</p>
              <h3>No tienes categorías personales</h3>
              <p>Crea una para clasificar tus tareas sin depender del catálogo global.</p>
              <button className="retry-button" type="button" onClick={() => openCreate('personal')}>
                Crear categoría
              </button>
            </div>
          )}

          {state === 'success' && personal.length > 0 && (
            <ul className="category-list">
              {personal.map((category) => (
                <li className="category-row" key={category.id}>
                  <span className="category-swatch" style={{ background: category.color }} aria-hidden="true" />
                  <div className="category-row__body">
                    <div className="category-row__title">
                      <strong>{category.name}</strong>
                      {!category.active && <span className="status-chip status-chip--off"><span />Inactiva</span>}
                    </div>
                    {category.description && <p>{category.description}</p>}
                  </div>
                  <div className="category-row__actions">
                    <button
                      className="row-action"
                      type="button"
                      onClick={() => openEdit(category)}
                      disabled={busyId === category.id}
                    >
                      Editar
                    </button>
                    <button
                      className="row-action row-action--danger"
                      type="button"
                      onClick={() => handleDelete(category)}
                      disabled={busyId === category.id}
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-panel" aria-labelledby="global-categories-title">
          <div className="admin-toolbar">
            <div>
              <p className="eyebrow">Catálogo compartido</p>
              <h2 id="global-categories-title" className="category-global-title">
                Categorías globales
              </h2>
            </div>

            {isSuperAdmin && (
              <button className="submit-button tasks-new" type="button" onClick={() => openCreate('global')}>
                <span>Nueva global</span>
                <span aria-hidden="true">+</span>
              </button>
            )}
          </div>

          {!isSuperAdmin && (
            <p className="category-readonly-note">
              Solo un SUPERADMIN puede crear o editar el catálogo global.
            </p>
          )}

          {state === 'success' && global.length === 0 && (
            <div className="state-panel" role="status">
              <p className="state-panel__code">Catálogo / Vacío</p>
              <h3>No hay categorías globales que coincidan</h3>
              <p>Ajusta la búsqueda para ver otras categorías del catálogo compartido.</p>
            </div>
          )}

          {state === 'success' && global.length > 0 && (
            <ul className="category-list">
              {global.map((category) => (
                <li className="category-row" key={category.id}>
                  <span className="category-swatch" style={{ background: category.color }} aria-hidden="true" />
                  <div className="category-row__body">
                    <div className="category-row__title">
                      <strong>{category.name}</strong>
                      <span className="category-scope">Global</span>
                      {!category.active && <span className="status-chip status-chip--off"><span />Inactiva</span>}
                    </div>
                    {category.description && <p>{category.description}</p>}
                  </div>
                  {isSuperAdmin && (
                    <div className="category-row__actions">
                      <button
                        className="row-action"
                        type="button"
                        onClick={() => openEdit(category)}
                        disabled={busyId === category.id}
                      >
                        Editar
                      </button>
                      <button
                        className="row-action row-action--danger"
                        type="button"
                        onClick={() => handleDeactivate(category)}
                        disabled={busyId === category.id || !category.active}
                        title={!category.active ? 'La categoría ya está inactiva.' : undefined}
                      >
                        Desactivar
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>{`Sesión ${user.role} · categorías`}</span>
      </footer>
    </div>
  )
}
