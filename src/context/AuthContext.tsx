import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '@/api'
import { configureHttp } from '@/lib/http'
import { decodeUser } from '@/lib/jwt'
import { tokenStore } from '@/lib/storage'
import { invalidateQueries } from '@/hooks/useQuery'
import { AuthContext, type AuthContextValue } from './useAuth'


function readSession() {
  const token = tokenStore.get()
  const user = token ? decodeUser(token) : null
  if (!token || !user || user.expiresAt <= Date.now()) {
    tokenStore.clear()
    return { token: null, user: null }
  }
  return { token, user }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readSession)

  const logout = useCallback(() => {
    tokenStore.clear()
    invalidateQueries()
    setSession({ token: null, user: null })
  }, [])

  // Wire the HTTP layer during the first render, *before* any child effect
  // can fire a request (child effects run before parent effects).
  useState(() => configureHttp({ getToken: () => tokenStore.get(), onUnauthorized: logout }))

  // Auto sign-out exactly when the JWT expires.
  useEffect(() => {
    if (!session.user) return
    const ms = session.user.expiresAt - Date.now()
    const t = setTimeout(logout, Math.max(0, Math.min(ms, 2 ** 31 - 1)))
    return () => clearTimeout(t)
  }, [session.user, logout])

  const login = useCallback(async (email: string, password: string) => {
    const { token } = await authApi.login({ email: email.trim(), password })
    const user = decodeUser(token)
    if (!token || !user) throw new Error('Unexpected response from server.')
    tokenStore.set(token)
    setSession({ token, user })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ ...session, isAuthenticated: !!session.token, login, logout }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

