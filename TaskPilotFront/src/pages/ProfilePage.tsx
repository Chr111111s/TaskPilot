import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { AppLink } from '../components/AppLink'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/api'
import { changePassword, updateProfile } from '../services/profile'

type SaveState = 'idle' | 'saving' | 'success' | 'error'

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(date)
}

export function ProfilePage() {
  const { user, token, logout, updateUser } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [fieldError, setFieldError] = useState('')
  const [serverError, setServerError] = useState('')
  const [state, setState] = useState<SaveState>('idle')
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordState, setPasswordState] = useState<SaveState>('idle')
  const [passwordError, setPasswordError] = useState('')
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    document.title = 'TaskPilot · Mi perfil'
  }, [])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value)
    setFieldError('')
    setServerError('')
    setState('idle')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = name.trim()

    if (trimmed.length < 2) {
      setFieldError('Escribe tu nombre completo.')
      return
    }

    if (trimmed.length > 100) {
      setFieldError('El nombre no puede superar los 100 caracteres.')
      return
    }

    if (!token) {
      return
    }

    setState('saving')
    setServerError('')

    updateProfile(token, { name: trimmed })
      .then((updated) => {
        updateUser(updated)
        setName(updated.name)
        setState('success')
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError) {
          if (error.status === 401) {
            logout()
            return
          }

          setServerError(error.message)
          setFieldError(error.fieldErrors.name ?? '')
          setState('error')
          return
        }

        setServerError(error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
        setState('error')
      })
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setPasswordForm((current) => ({ ...current, [name]: value }))
    setPasswordFieldErrors((current) => {
      if (!current[name]) {
        return current
      }

      const next = { ...current }
      delete next[name]
      return next
    })
    setPasswordError('')
    setPasswordState('idle')
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token) {
      return
    }

    const errors: Record<string, string> = {}

    if (!passwordForm.currentPassword) {
      errors.currentPassword = 'Escribe tu contraseña actual.'
    }

    if (passwordForm.newPassword.length < 8 || passwordForm.newPassword.length > 72) {
      errors.newPassword = 'La contraseña debe tener entre 8 y 72 caracteres.'
    } else if (!/^(?=.*[A-Za-z])(?=.*\d).+$/.test(passwordForm.newPassword)) {
      errors.newPassword = 'Incluye al menos una letra y un número.'
    }

    if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      errors.confirmPassword = 'La confirmación no coincide.'
    }

    if (Object.keys(errors).length > 0) {
      setPasswordFieldErrors(errors)
      return
    }

    setPasswordState('saving')
    setPasswordError('')

    changePassword(token, {
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    })
      .then(() => {
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
        setPasswordState('success')
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError) {
          if (error.status === 401) {
            logout()
            return
          }

          setPasswordError(error.message)
          setPasswordFieldErrors(error.fieldErrors)
          setPasswordState('error')
          return
        }

        setPasswordError(error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
        setPasswordState('error')
      })
  }

  if (!user) {
    return null
  }

  const isAdmin = user.role === 'ADMIN' || user.role === 'SUPERADMIN'

  return (
    <div className="app-shell">
      <TopBar user={user} onLogout={logout} />

      <main className="profile-layout">
        <section className="profile-intro" aria-labelledby="profile-title">
          <p className="eyebrow">Cuenta / Credencial</p>

          <h1 className="profile-title" id="profile-title">
            Tu <span>identidad</span>
          </h1>

          <p className="lede">
            Los datos que identifican tu cuenta en TaskPilot. Puedes cambiar tu nombre; el correo y
            el rol los administra un SUPERADMIN.
          </p>

          <article className="identity-card" aria-label="Resumen de la cuenta">
            <div className="identity-card__head">
              <span className="identity-card__avatar" aria-hidden="true">
                {initials(user.name) || 'TP'}
              </span>
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
              <span className={`role-pill role-pill--${user.role}`}>{user.role}</span>
            </div>

            <dl className="identity-card__data">
              <div>
                <dt>Cuenta</dt>
                <dd>#{user.id.toString().padStart(4, '0')}</dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>{user.enabled ? 'Activa' : 'Deshabilitada'}</dd>
              </div>
              <div>
                <dt>Alta</dt>
                <dd>{formatDate(user.createdAt)}</dd>
              </div>
            </dl>

            <div className="identity-card__scope">
              <span>Alcance del rol</span>
              <span className="scope-ticks" aria-hidden="true">
                <span className="is-filled" />
                <span className={user.role !== 'USER' ? 'is-filled' : ''} />
                <span className={user.role === 'SUPERADMIN' ? 'is-filled' : ''} />
              </span>
              <b>{user.role === 'USER' ? '1/3' : user.role === 'ADMIN' ? '2/3' : '3/3'}</b>
            </div>
          </article>

          {isAdmin && (
            <p className="profile-admin-note">
              Tienes permisos administrativos.{' '}
              <AppLink to="/admin/usuarios">Abrir el registro de usuarios</AppLink>
            </p>
          )}
        </section>

        <section className="profile-panel" aria-labelledby="profile-form-title">
          <div className="register-panel__head">
            <p className="eyebrow">Datos personales</p>
            <h2 id="profile-form-title">Editar perfil</h2>
            <p>El nombre se muestra en la barra superior y en tu credencial.</p>
          </div>

          {state === 'success' && (
            <div className="form-success" role="status">
              <strong>Perfil actualizado.</strong>
              <span>Tu nombre ya se guardó en la cuenta.</span>
            </div>
          )}

          {serverError && (
            <div className="form-alert" role="alert">
              <strong>No se pudo guardar el perfil.</strong>
              <span>{serverError}</span>
            </div>
          )}

          <form className="register-form" onSubmit={handleSubmit} noValidate>
            <div className={`register-field${fieldError ? ' register-field--invalid' : ''}`}>
              <div className="register-field__label">
                <label htmlFor="profile-name">Nombre completo *</label>
                <span className="register-field__index" aria-hidden="true">
                  01
                </span>
              </div>
              <input
                id="profile-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={handleChange}
                aria-invalid={Boolean(fieldError)}
                aria-describedby={fieldError ? 'profile-name-error' : undefined}
              />
              {fieldError && (
                <p className="register-field__error" id="profile-name-error">
                  {fieldError}
                </p>
              )}
            </div>

            <div className="register-field register-field--readonly">
              <div className="register-field__label">
                <label htmlFor="profile-email">Correo electrónico</label>
                <span className="register-field__index" aria-hidden="true">
                  02
                </span>
              </div>
              <input id="profile-email" type="email" value={user.email} readOnly />
              <p className="field-hint">Solo un SUPERADMIN puede cambiar el correo de la cuenta.</p>
            </div>

            <div className="register-field register-field--readonly">
              <div className="register-field__label">
                <label htmlFor="profile-role">Rol asignado</label>
                <span className="register-field__index" aria-hidden="true">
                  03
                </span>
              </div>
              <input id="profile-role" type="text" value={user.role} readOnly />
              <p className="field-hint">Los roles se asignan desde la administración de usuarios.</p>
            </div>

            <button className="submit-button" type="submit" disabled={state === 'saving'}>
              <span>{state === 'saving' ? 'Guardando…' : 'Guardar cambios'}</span>
              <span aria-hidden="true">{state === 'saving' ? '··' : '→'}</span>
            </button>
          </form>

          <div className="profile-password" aria-labelledby="profile-password-title">
            <div className="register-panel__head">
              <p className="eyebrow">Seguridad</p>
              <h2 id="profile-password-title">Cambiar contraseña</h2>
              <p>Usa al menos 8 caracteres, con una letra y un número.</p>
            </div>

            {passwordState === 'success' && (
              <div className="form-success" role="status">
                <strong>Contraseña actualizada.</strong>
                <span>Usa la nueva contraseña en tu próximo inicio de sesión.</span>
              </div>
            )}

            {passwordError && (
              <div className="form-alert" role="alert">
                <strong>No se pudo cambiar la contraseña.</strong>
                <span>{passwordError}</span>
              </div>
            )}

            <form className="register-form" onSubmit={handlePasswordSubmit} noValidate>
              <div className={`register-field${passwordFieldErrors.currentPassword ? ' register-field--invalid' : ''}`}>
                <div className="register-field__label">
                  <label htmlFor="profile-current-password">Contraseña actual *</label>
                </div>
                <input
                  id="profile-current-password"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                />
                {passwordFieldErrors.currentPassword && (
                  <p className="register-field__error">{passwordFieldErrors.currentPassword}</p>
                )}
              </div>

              <div className={`register-field${passwordFieldErrors.newPassword ? ' register-field--invalid' : ''}`}>
                <div className="register-field__label">
                  <label htmlFor="profile-new-password">Nueva contraseña *</label>
                </div>
                <input
                  id="profile-new-password"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                />
                {passwordFieldErrors.newPassword && (
                  <p className="register-field__error">{passwordFieldErrors.newPassword}</p>
                )}
              </div>

              <div className={`register-field${passwordFieldErrors.confirmPassword ? ' register-field--invalid' : ''}`}>
                <div className="register-field__label">
                  <label htmlFor="profile-confirm-password">Confirmar contraseña *</label>
                </div>
                <input
                  id="profile-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                />
                {passwordFieldErrors.confirmPassword && (
                  <p className="register-field__error">{passwordFieldErrors.confirmPassword}</p>
                )}
              </div>

              <button className="submit-button" type="submit" disabled={passwordState === 'saving'}>
                <span>{passwordState === 'saving' ? 'Actualizando…' : 'Actualizar contraseña'}</span>
                <span aria-hidden="true">{passwordState === 'saving' ? '··' : '→'}</span>
              </button>
            </form>
          </div>

          <p className="auth-switch">
            <AppLink to="/">Volver al dashboard</AppLink>
          </p>
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>{`Sesión ${user.role} · ${user.email}`}</span>
      </footer>
    </div>
  )
}
