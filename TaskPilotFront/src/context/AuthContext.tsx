import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiRequestError, fetchCurrentUser, loginUser, type LoginInput } from '../services/auth'
import { clearSession, readSession, writeSession } from '../services/session'
import type { User } from '../types/user'
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readSession)
  const [status, setStatus] = useState<AuthStatus>(session ? 'loading' : 'anonymous')
  const token = session?.token

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()
    let active = true

    fetchCurrentUser(token, controller.signal)
      .then((user) => {
        if (!active) {
          return
        }

        const nextSession = { token, user }
        writeSession(nextSession)
        setSession(nextSession)
        setStatus('authenticated')
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === 'AbortError')) {
          return
        }

        if (error instanceof ApiRequestError && error.status === 401) {
          clearSession()
          setSession(null)
          setStatus('anonymous')
          return
        }

        // Keep the stored session when the API is temporarily unreachable.
        setStatus('authenticated')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [token])

  const login = useCallback(async (input: LoginInput) => {
    const response = await loginUser(input)
    const nextSession = { token: response.token, user: response.user }

    writeSession(nextSession)
    setSession(nextSession)
    setStatus('authenticated')

    return response.user
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
    setStatus('anonymous')
  }, [])

  const refreshUser = useCallback(async () => {
    if (!token) {
      return
    }

    const user = await fetchCurrentUser(token)
    const nextSession = { token, user }

    writeSession(nextSession)
    setSession(nextSession)
  }, [token])

  const updateUser = useCallback((user: User) => {
    setSession((current) => {
      if (!current) {
        return current
      }

      const nextSession = { token: current.token, user }
      writeSession(nextSession)
      return nextSession
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: token ?? null,
      status,
      login,
      logout,
      refreshUser,
      updateUser,
    }),
    [session, token, status, login, logout, refreshUser, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
