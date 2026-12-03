import { isRoleName, type Role } from '../types/role'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/+$/, '')

function isRole(value: unknown): value is Role {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>
  return typeof candidate.id === 'number' && isRoleName(candidate.name)
}

export async function fetchRoles(signal?: AbortSignal): Promise<Role[]> {
  const response = await fetch(`${API_BASE_URL}/roles`, {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    throw new Error(`La API respondió con estado ${response.status}.`)
  }

  const payload: unknown = await response.json()

  if (!Array.isArray(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload.filter(isRole)
}
