import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { AppLink } from '../components/AppLink'
import { TopBar } from '../components/TopBar'
import { ApiRequestError, registerUser } from '../services/auth'
import type { User } from '../types/user'

interface FormValues {
  name: string
  email: string
  password: string
  confirmPassword: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_FORM: FormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()

  if (name.length < 2) {
    errors.name = 'Escribe tu nombre completo.'
  } else if (name.length > 100) {
    errors.name = 'El nombre no puede superar los 100 caracteres.'
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Ingresa un correo válido.'
  } else if (email.length > 150) {
    errors.email = 'El correo no puede superar los 150 caracteres.'
  }

  if (values.password.length < 8) {
    errors.password = 'La contraseña debe tener al menos 8 caracteres.'
  } else if (values.password.length > 72) {
    errors.password = 'La contraseña no puede superar los 72 caracteres.'
  } else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Incluye al menos una letra y un número.'
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.'
  }

  return errors
}

export function RegisterPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdUser, setCreatedUser] = useState<User | null>(null)

  useEffect(() => {
    document.title = 'TaskPilot · Crear cuenta'
  }, [])

  const hasLetter = /[A-Za-z]/.test(values.password)
  const hasNumber = /\d/.test(values.password)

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

    registerUser({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
    })
      .then((user) => {
        setCreatedUser(user)
        setValues(EMPTY_FORM)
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
          <AppLink className="topbar-link" to="/login">
            Iniciar sesión
          </AppLink>
        }
        statusState="success"
        statusLabel="Registro abierto"
        endpoint="POST /api/v1/auth/register"
      />

      <main className="register-layout">
        <section className="register-intro" aria-labelledby="register-page-title">
          <p className="eyebrow">Acceso / Alta de cuenta</p>

          <h1 className="register-title" id="register-page-title">
            Nuevo <span>operador</span>
          </h1>

          <p className="lede">
            Crea tu cuenta para entrar a TaskPilot. El registro público siempre asigna el rol
            básico: los permisos administrativos se otorgan después.
          </p>

          <div className="clearance-card">
            <div className="clearance-card__head">
              <span>Rol de entrada</span>
              <span className="role-code">USER</span>
            </div>
            <p>
              Tendrás acceso a tus tareas, metas y categorías personales. No verás información de
              otras cuentas.
            </p>
            <div className="clearance-card__meter">
              <span className="clearance-card__label">Alcance</span>
              <span className="clearance-card__ticks" aria-hidden="true">
                <span className="is-filled" />
                <span />
                <span />
              </span>
              <span className="clearance-card__value">1/3</span>
            </div>
          </div>

          <ul className="register-notes">
            <li>
              <span>01</span> La contraseña se guarda cifrada con BCrypt.
            </li>
            <li>
              <span>02</span> El correo identifica tu cuenta y debe ser único.
            </li>
            <li>
              <span>03</span> No puedes elegir un rol administrativo desde este formulario.
            </li>
          </ul>
        </section>

        <section className="register-panel" aria-labelledby="register-form-title">
          {createdUser ? (
            <div className="register-success" role="status">
              <p className="eyebrow">Alta completada</p>
              <h2>Cuenta creada</h2>
              <p>
                Tu cuenta quedó registrada con el rol <strong>{createdUser.role}</strong>. Ya puedes
                iniciar sesión con tu correo y contraseña.
              </p>

              <dl className="success-data">
                <div>
                  <dt>Nombre</dt>
                  <dd>{createdUser.name}</dd>
                </div>
                <div>
                  <dt>Correo</dt>
                  <dd>{createdUser.email}</dd>
                </div>
                <div>
                  <dt>Rol</dt>
                  <dd>{createdUser.role}</dd>
                </div>
              </dl>

              <AppLink className="submit-button submit-button--link" to="/login">
                Iniciar sesión
              </AppLink>

              <p className="register-success__note">
                Tu sesión se mantiene en este navegador hasta que cierres sesión.
              </p>
            </div>
          ) : (
            <>
              <div className="register-panel__head">
                <p className="eyebrow">Formulario / 01</p>
                <h2 id="register-form-title">Datos de la cuenta</h2>
                <p>Los campos marcados con * son obligatorios.</p>
              </div>

              {serverError && (
                <div className="form-alert" role="alert">
                  <strong>No se pudo crear la cuenta.</strong>
                  <span>{serverError}</span>
                </div>
              )}

              <form className="register-form" onSubmit={handleSubmit} noValidate>
                <div className={`register-field${errors.name ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="name">Nombre completo *</label>
                    <span className="register-field__index" aria-hidden="true">
                      01
                    </span>
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                  />
                  {errors.name && (
                    <p className="register-field__error" id="name-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className={`register-field${errors.email ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="email">Correo electrónico *</label>
                    <span className="register-field__index" aria-hidden="true">
                      02
                    </span>
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && (
                    <p className="register-field__error" id="email-error">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className={`register-field${errors.password ? ' register-field--invalid' : ''}`}>
                  <div className="register-field__label">
                    <label htmlFor="password">Contraseña *</label>
                    <span className="register-field__index" aria-hidden="true">
                      03
                    </span>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={values.password}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error password-rules' : 'password-rules'}
                  />
                  <ul className="password-rules" id="password-rules">
                    <li className={values.password.length >= 8 ? 'is-met' : ''}>8 caracteres</li>
                    <li className={hasLetter && hasNumber ? 'is-met' : ''}>Una letra y un número</li>
                    <li className={values.password.length > 0 && values.password.length <= 72 ? 'is-met' : ''}>
                      Máximo 72 caracteres
                    </li>
                  </ul>
                  {errors.password && (
                    <p className="register-field__error" id="password-error">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div
                  className={`register-field${errors.confirmPassword ? ' register-field--invalid' : ''}`}
                >
                  <div className="register-field__label">
                    <label htmlFor="confirmPassword">Confirmar contraseña *</label>
                    <span className="register-field__index" aria-hidden="true">
                      04
                    </span>
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={values.confirmPassword}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                  />
                  {errors.confirmPassword && (
                    <p className="register-field__error" id="confirm-password-error">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                <button className="submit-button" type="submit" disabled={isSubmitting}>
                  <span>{isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}</span>
                  <span aria-hidden="true">{isSubmitting ? '··' : '→'}</span>
                </button>
              </form>

              <p className="auth-switch">
                ¿Ya tienes cuenta? <AppLink to="/login">Iniciar sesión</AppLink>
              </p>
            </>
          )}
        </section>
      </main>

      <footer className="page-footer">
        <span>TaskPilot Personal</span>
        <span>{createdUser ? 'Cuenta registrada · inicia sesión' : 'Registro público · nivel 01'}</span>
      </footer>
    </div>
  )
}

function pickFieldErrors(fieldErrors: Record<string, string>): FormErrors {
  const allowed: Array<keyof FormValues> = ['name', 'email', 'password']
  const picked: FormErrors = {}

  for (const field of allowed) {
    if (fieldErrors[field]) {
      picked[field] = fieldErrors[field]
    }
  }

  return picked
}
