import { isRoleName, type RoleName } from './role'

export interface User {
  id: number
  name: string
  email: string
  role: RoleName
  enabled: boolean
  createdAt: string
}

export function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.name === 'string' &&
    typeof candidate.email === 'string' &&
    isRoleName(candidate.role) &&
    typeof candidate.enabled === 'boolean' &&
    typeof candidate.createdAt === 'string'
  )
}
