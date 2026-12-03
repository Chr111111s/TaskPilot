import type { RoleName } from './role'

export interface User {
  id: number
  name: string
  email: string
  role: RoleName
  enabled: boolean
  createdAt: string
}
