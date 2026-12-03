import { isRoleName } from '../types/role'
import type { User } from '../types/user'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/+$/, '')

export interface RegisterInput {
  name: string
  email: string
  password: string
}

type FieldErrors = Record<string, string>

export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: FieldErrors

  constructor(status: number, message: string, code = 'REQUEST_ERROR', fieldErrors: FieldErrors = {}) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isFieldErrors(value: unknown): value is FieldErrors {
  return isRecord(value) && Object.values(value).every((item) => typeof item === 'string')
}

function isUser(value: unknown): value is User {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    isRoleName(value.role) &&
    typeof value.enabled === 'boolean' &&
    typeof value.createdAt === 'string'
  )
}

async function toApiError(response: Response): Promise<ApiRequestError> {
  let payload: unknown

  try {
    payload = await response.json()
  } catch {
    return new ApiRequestError(
      response.status,
      `La API respondió con estado ${response.status}.`,
    )
  }

  if (!isRecord(payload)) {
    return new ApiRequestError(
      response.status,
      `La API respondió con estado ${response.status}.`,
    )
  }

  return new ApiRequestError(
    response.status,
    typeof payload.message === 'string'
      ? payload.message
      : `La API respondió con estado ${response.status}.`,
    typeof payload.code === 'string' ? payload.code : 'REQUEST_ERROR',
    isFieldErrors(payload.fieldErrors) ? payload.fieldErrors : {},
  )
}

export async function registerUser(input: RegisterInput): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  const payload: unknown = await response.json()

  if (!isUser(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}
