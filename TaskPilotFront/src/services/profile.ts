import { API_BASE_URL, authHeaders, jsonHeaders, toApiError } from './api'
import { isUser, type User } from '../types/user'

export interface ProfileInput {
  name: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export async function fetchProfile(token: string, signal?: AbortSignal): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    headers: authHeaders(token),
    signal,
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

export async function updateProfile(token: string, input: ProfileInput): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: 'PUT',
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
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

export async function changePassword(token: string, input: ChangePasswordInput): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/profile/password`, {
    method: 'PUT',
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
    },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }
}
