import { createContext, useContext } from 'react'
import type { LoginInput } from '../services/auth'
import type { User } from '../types/user'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

export interface AuthContextValue {
  user: User | null
  token: string | null
  status: AuthStatus
  login: (input: LoginInput) => Promise<User>
  logout: () => void
  refreshUser: () => Promise<void>
  updateUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.')
  }

  return context
}
