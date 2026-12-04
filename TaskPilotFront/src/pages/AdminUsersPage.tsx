import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import {
  adminUpdateUser,
  assignUserRole,
  fetchUsers,
  updateUserStatus,
} from '../services/users'
import { ROLE_NAMES, type RoleName } from '../types/role'
import type { User } from '../types/user'

type LoadState = 'loading' | 'success' | 'error'

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(date)
}

export function AdminUsersPage() {
  const { user, token, logout, updateUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [state, setState] = useState<LoadState>('loading')
  const [loadError, setLoadError] = useState('')
  const [requestId, setRequestId] = useState(0)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'ALL' | RoleName>('ALL')
  const [busyId, setBusyId] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [editing, setEditing] = useState<User | null>(null)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editErrors, setEditErrors] = useState<Record<string, string>>({})
  const [savingEdit, setSavingEdit] = useState(false)

  const isSuperAdmin = user?.role === 'SUPERADMIN'

  const reload = useCallback(() => {
    setState('loading')
    setLoadError('')
    setRequestId((id) => id + 1)
  }, [])

  useEffect(() => {
    document.title = 'TaskPilot · Usuarios'
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    fetchUsers(token, controller.signal)
      .then((data) => {
        setUsers(data)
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

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()

    return users.filter((item) => {
      const matchesRole = roleFilter === 'ALL' || item.role === roleFilter
      const matchesSearch =
        term.length === 0 ||
        item.name.toLowerCase().includes(term) ||
        item.email.toLowerCase().includes(term)

      return matchesRole && matchesSearch
    })
  }, [roleFilter, search, users])

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((item) => item.enabled).length,
      admins: users.filter((item) => item.role === 'ADMIN').length,
      superAdmins: users.filter((item) => item.role === 'SUPERADMIN').length,
    }),
    [users],
  )

  function replaceUser(updated: User) {
    setUsers((current) => current.map((item) => (item.id === updated.id ? updated : item)))

    if (user && updated.id === user.id) {
      updateUser(updated)
    }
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

  function startEditing(target: User) {
    setEditing(target)
    setEditName(target.name)
    setEditEmail(target.email)
    setEditErrors({})
    setActionError('')
    setNotice('')
  }

  function cancelEditing() {
    setEditing(null)
    setEditErrors({})
  }

  function handleEditChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target

    if (name === 'name') {
      setEditName(value)
    } else {
      setEditEmail(value)
    }

    setEditErrors((current) => {
      if (!current[name]) {
        return current
      }

      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editing || !token) {
      return
    }

    const errors: Record<string, string> = {}
    const name = editName.trim()
    const email = editEmail.trim()

    if (name.length < 2 || name.length > 100) {
      errors.name = 'El nombre debe tener entre 2 y 100 caracteres.'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) {
      errors.email = 'Ingresa un correo válido de hasta 150 caracteres.'
    }

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors)
      return
    }

    setSavingEdit(true)
    setActionError('')

    adminUpdateUser(token, editing.id, { name, email })
      .then((updated) => {
        replaceUser(updated)
        setEditing(null)
        setNotice(`Datos de ${updated.name} actualizados.`)
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError) {
          setEditErrors(error.fieldErrors)
        }

        handleApiError(error, 'No se pudo actualizar el usuario.')
      })
      .finally(() => setSavingEdit(false))
  }

  function handleRoleChange(target: User, role: RoleName) {
    if (!token || role === target.role) {
      return
    }

    const confirmed = window.confirm(
      `¿Cambiar el rol de ${target.name} de ${target.role} a ${role}?`,
    )

    if (!confirmed) {
      return
    }

    setBusyId(target.id)
    setActionError('')
    setNotice('')

    assignUserRole(token, target.id, role)
      .then((updated) => {
        replaceUser(updated)
        setNotice(`${updated.name} ahora tiene el rol ${updated.role}.`)
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo cambiar el rol.'))
      .finally(() => setBusyId(null))
  }

  function handleStatusChange(target: User) {
    if (!token) {
      return
    }

    if (target.enabled) {
      const confirmed = window.confirm(
        `¿Desactivar la cuenta de ${target.name}? No podrá iniciar sesión hasta que la actives de nuevo.`,
      )

      if (!confirmed) {
        return
      }
    }

    setBusyId(target.id)
    setActionError('')
    setNotice('')

    updateUserStatus(token, target.id, !target.enabled)
      .then((updated) => {
        replaceUser(updated)
        setNotice(
          updated.enabled
            ? `La cuenta de ${updated.name} quedó activa.`
            : `La cuenta de ${updated.name} quedó deshabilitada.`,
        )
      })
      .catch((error: unknown) => handleApiError(error, 'No se pudo cambiar el estado.'))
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
        statusLabel={state === 'loading' ? 'Consultando' : state === 'error' ? 'Sin respuesta' : 'Registro en línea'}
        endpoint="GET /api/v1/admin/users"
      />

      <main className="admin-layout">
        <section className="admin-head" aria-labelledby="admin-title">
          <div>
            <p className="eyebrow">Administración / Usuarios</p>
            <h1 className="admin-title" id="admin-title">
              Registro de <span>cuentas</span>
            </h1>
            <p className="lede">
              Consulta las cuentas del sistema, ajusta su estado y, si eres SUPERADMIN, edita sus
              datos y asigna roles.
            </p>
          </div>

          <dl className="admin-stats" aria-label="Resumen de usuarios">
            <div>
              <dt>Total</dt>
              <dd>{state === 'loading' ? '—' : stats.total.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Activas</dt>
              <dd>{state === 'loading' ? '—' : stats.active.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Admin</dt>
              <dd>{state === 'loading' ? '—' : stats.admins.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Super</dt>
              <dd>{state === 'loading' ? '—' : stats.superAdmins.toString().padStart(2, '0')}</dd>
            </div>
          </dl>
        </section>

        <section className="admin-panel" aria-labelledby="admin-list-title">
          <div className="admin-toolbar">
            <div className="admin-toolbar__filters">
              <label className="admin-search">
                <span>Buscar</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nombre o correo"
                />
              </label>

              <label className="admin-filter">
                <span>Rol</span>
                <select
                  value={roleFilter}
                  onChange={(event) => setRoleFilter(event.target.value as 'ALL' | RoleName)}
                >
                  <option value="ALL">Todos</option>
                  {ROLE_NAMES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button className="refresh-button" type="button" onClick={reload} disabled={state === 'loading'}>
              {state === 'loading' ? 'Consultando…' : 'Actualizar'}
            </button>
          </div>

          <div className="admin-panel__title">
            <h2 id="admin-list-title">Cuentas registradas</h2>
            <span>
              {state === 'loading'
                ? 'Sincronizando'
                : `${filteredUsers.length} de ${users.length} cuentas`}
            </span>
          </div>

          {notice && (
            <div className="form-success" role="status">
              <strong>Cambio aplicado.</strong>
              <span>{notice}</span>
            </div>
          )}

          {actionError && (
            <div className="form-alert" role="alert">
              <strong>No se pudo completar la acción.</strong>
              <span>{actionError}</span>
            </div>
          )}

          {editing && (
            <form className="user-editor" onSubmit={handleEditSubmit} noValidate>
              <div className="user-editor__head">
                <div>
                  <p className="eyebrow">Editando cuenta</p>
                  <h3>{editing.name}</h3>
                </div>
                <button className="text-button" type="button" onClick={cancelEditing}>
                  Cancelar
                </button>
              </div>

              <div className="user-editor__grid">
                <div className={`register-field${editErrors.name ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="edit-name">Nombre</label>
                  </div>
                  <input
                    id="edit-name"
                    name="name"
                    type="text"
                    value={editName}
                    onChange={handleEditChange}
                    aria-invalid={Boolean(editErrors.name)}
                  />
                  {editErrors.name && <p className="register-field__error">{editErrors.name}</p>}
                </div>

                <div className={`register-field${editErrors.email ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="edit-email">Correo</label>
                  </div>
                  <input
                    id="edit-email"
                    name="email"
                    type="email"
                    value={editEmail}
                    onChange={handleEditChange}
                    aria-invalid={Boolean(editErrors.email)}
                  />
                  {editErrors.email && <p className="register-field__error">{editErrors.email}</p>}
                </div>
              </div>

              <button className="submit-button" type="submit" disabled={savingEdit}>
                <span>{savingEdit ? 'Guardando…' : 'Guardar datos'}</span>
                <span aria-hidden="true">{savingEdit ? '··' : '→'}</span>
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
              <h3>No se pudo cargar el registro</h3>
              <p>{loadError} Verifica que el backend esté corriendo y vuelve a intentar.</p>
              <button className="retry-button" type="button" onClick={reload}>
                Reintentar
              </button>
            </div>
          )}

          {state === 'success' && filteredUsers.length === 0 && (
            <div className="state-panel" role="status">
              <p className="state-panel__code">Registro / Sin coincidencias</p>
              <h3>No hay cuentas que coincidan</h3>
              <p>Ajusta la búsqueda o el filtro de rol para ver otras cuentas.</p>
            </div>
          )}

          {state === 'success' && filteredUsers.length > 0 && (
            <div className="roster-wrap">
              <table className="roster">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Cuenta</th>
                    <th scope="col">Rol</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Alta</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((item, index) => {
                    const isSelf = item.id === user.id
                    const canTouchSuperAdmin = isSuperAdmin || item.role !== 'SUPERADMIN'
                    const isBusy = busyId === item.id

                    return (
                      <tr key={item.id}>
                        <td className="roster__index">
                          {(index + 1).toString().padStart(2, '0')}
                        </td>
                        <td>
                          <strong>{item.name}</strong>
                          <span>{item.email}</span>
                          {isSelf && <em>Tu cuenta</em>}
                        </td>
                        <td>
                          {isSuperAdmin ? (
                            <select
                              className={`role-select role-select--${item.role}`}
                              value={item.role}
                              onChange={(event) =>
                                handleRoleChange(item, event.target.value as RoleName)
                              }
                              disabled={isBusy}
                              aria-label={`Rol de ${item.name}`}
                            >
                              {ROLE_NAMES.map((role) => (
                                <option key={role} value={role}>
                                  {role}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className={`role-pill role-pill--${item.role}`}>{item.role}</span>
                          )}
                        </td>
                        <td>
                          <span className={`status-chip status-chip--${item.enabled ? 'on' : 'off'}`}>
                            <span aria-hidden="true" />
                            {item.enabled ? 'Activa' : 'Deshabilitada'}
                          </span>
                        </td>
                        <td className="roster__date">{formatDate(item.createdAt)}</td>
                        <td>
                          <div className="roster__actions">
                            {isSuperAdmin && (
                              <button
                                className="row-action"
                                type="button"
                                onClick={() => startEditing(item)}
                                disabled={isBusy}
                              >
                                Editar
                              </button>
                            )}
                            <button
                              className={`row-action${item.enabled ? ' row-action--danger' : ''}`}
                              type="button"
                              onClick={() => handleStatusChange(item)}
                              disabled={isBusy || isSelf || !canTouchSuperAdmin}
                              title={
                                isSelf
                                  ? 'No puedes cambiar el estado de tu propia cuenta.'
                                  : !canTouchSuperAdmin
                                    ? 'Solo un SUPERADMIN puede modificar cuentas SUPERADMIN.'
                                    : undefined
                              }
                            >
                              {item.enabled ? 'Desactivar' : 'Activar'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>{`Sesión ${user.role} · administración de usuarios`}</span>
      </footer>
    </div>
  )
}
