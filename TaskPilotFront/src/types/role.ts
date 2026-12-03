export const ROLE_NAMES = ['USER', 'ADMIN', 'SUPERADMIN'] as const

export type RoleName = (typeof ROLE_NAMES)[number]

export interface Role {
  id: number
  name: RoleName
}

export function isRoleName(value: unknown): value is RoleName {
  return typeof value === 'string' && (ROLE_NAMES as readonly string[]).includes(value)
}
