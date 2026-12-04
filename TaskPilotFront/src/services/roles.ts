import { API_BASE_URL, authHeaders, toApiError } from './api'
import { isRoleName, type Role } from '../types/role'

function isRole(value: unknown): value is Role {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>
  return typeof candidate.id === 'number' && isRoleName(candidate.name)
}

export async function fetchRoles(token: string, signal?: AbortSignal): Promise<Role[]> {
  const response = await fetch(`${API_BASE_URL}/roles`, {
    headers: authHeaders(token),
    signal,
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  const payload: unknown = await response.json()

  if (!Array.isArray(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload.filter(isRole)
}
