import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { AppLink } from '../components/AppLink'
import { TopBar } from '../components/TopBar'
import { useAuth } from '../context/auth-context'
import { ApiRequestError } from '../services/auth'
import { navigate } from '../utils/navigation'

interface FormValues {
  email: string
  password: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_FORM: FormValues = {
  email: '',
  password: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const email = values.email.trim()

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Ingresa un correo válido.'
  } else if (email.length > 150) {
    errors.email = 'El correo no puede superar los 150 caracteres.'
  }

  if (values.password.length === 0) {
    errors.password = 'La contraseña es obligatoria.'
  } else if (values.password.length > 72) {
    errors.password = 'La contraseña no puede superar los 72 caracteres.'
  }

  return errors
}

export function LoginPage() {
  const { login } = useAuth()
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    document.title = 'TaskPilot · Iniciar sesión'
  }, [])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.target.name as keyof FormValues
    const { value } = event.target

    setValues((current) => ({ ...current, [field]: value }))
    setServerError('')
    setErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    setServerError('')

    login({
      email: values.email.trim(),
      password: values.password,
    })
      .then(() => {
        setValues(EMPTY_FORM)
        navigate('/')
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError) {
          setServerError(error.message)
          setErrors((current) => ({ ...current, ...pickFieldErrors(error.fieldErrors) }))
          return
        }

        setServerError(error instanceof Error ? error.message : 'Ocurrió un error inesperado.')
      })
      .finally(() => setIsSubmitting(false))
  }

  return (
    <div className="app-shell">
      <TopBar
        action={
          <AppLink className="topbar-link" to="/registro">
            Crear cuenta
          </AppLink>
        }
        statusState="success"
        statusLabel="Acceso JWT"
        endpoint="POST /api/v1/auth/login"
      />

      <main className="register-layout login-layout">
        <section className="register-intro" aria-labelledby="login-page-title">
          <p className="eyebrow">Acceso / Sesión</p>

          <h1 className="register-title" id="login-page-title">
            Entrar al <span>panel</span>
          </h1>

          <p className="lede">
            Autentica tu cuenta para consultar el catálogo y operar tus tareas. La API valida el
            token en cada solicitud protegida.
          </p>

          <div className="clearance-card">
            <div className="clearance-card__head">
              <span>Sesión</span>
              <span className="role-code">JWT</span>
            </div>
            <p>
              Tu contraseña se verifica con BCrypt. El token viaja en la cabecera
              <code> Authorization </code> y expira automáticamente.
            </p>
            <div className="clearance-card__meter">
              <span className="clearance-card__label">Transporte</span>
              <span className="clearance-card__ticks" aria-hidden="true">
                <span className="is-filled" />
                <span className="is-filled" />
                <span />
              </span>
              <span className="clearance-card__value">Bearer</span>
            </div>
          </div>

          <ul className="register-notes">
            <li>
              <span>01</span> El correo no distingue mayúsculas ni espacios accidentales.
            </li>
            <li>
              <span>02</span> Si la sesión expira, la aplicación te devuelve al login.
            </li>
            <li>
              <span>03</span> Cerrar sesión elimina el token guardado en este navegador.
            </li>
          </ul>
        </section>

        <section className="register-panel" aria-labelledby="login-form-title">
          <div className="register-panel__head">
            <p className="eyebrow">Formulario / 01</p>
            <h2 id="login-form-title">Credenciales</h2>
            <p>Usa la cuenta que registraste en TaskPilot.</p>
          </div>

          {serverError && (
            <div className="form-alert" role="alert">
              <strong>No se pudo iniciar sesión.</strong>
              <span>{serverError}</span>
            </div>
          )}

          <form className="register-form" onSubmit={handleSubmit} noValidate>
            <div className={`register-field${errors.email ? ' register-field--invalid' : ''}`}>
              <div className="register-field__label">
                <label htmlFor="login-email">Correo electrónico *</label>
                <span className="register-field__index" aria-hidden="true">
                  01
                </span>
              </div>
              <input
                id="login-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
              />
              {errors.email && (
                <p className="register-field__error" id="login-email-error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className={`register-field${errors.password ? ' register-field--invalid' : ''}`}>
              <div className="register-field__label">
                <label htmlFor="login-password">Contraseña *</label>
                <span className="register-field__index" aria-hidden="true">
                  02
                </span>
              </div>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={values.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              {errors.password && (
                <p className="register-field__error" id="login-password-error">
                  {errors.password}
                </p>
              )}
            </div>

            <button className="submit-button" type="submit" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Verificando…' : 'Iniciar sesión'}</span>
              <span aria-hidden="true">{isSubmitting ? '··' : '→'}</span>
            </button>
          </form>

          <p className="auth-switch">
            ¿Aún no tienes cuenta? <AppLink to="/registro">Crear una cuenta</AppLink>
          </p>
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>Acceso protegido · JWT</span>
      </footer>
    </div>
  )
}

function pickFieldErrors(fieldErrors: Record<string, string>): FormErrors {
  const allowed: Array<keyof FormValues> = ['email', 'password']
  const picked: FormErrors = {}

  for (const field of allowed) {
    if (fieldErrors[field]) {
      picked[field] = fieldErrors[field]
    }
  }

  return picked
}
