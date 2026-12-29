import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import { AuthSession } from '../../domain/entities/AuthSession'
import { User } from '../../domain/entities/User'
import { LoginCredentials } from '../../domain/entities/AuthCredentials'
import { ApiAuthRepository } from '../../infrastructure/repositories/ApiAuthRepository'
import { LoginUseCase } from '../../application/use-cases/LoginUseCase'
import { trackActivity } from '../../../../shared/activity/activityTracker'

interface AuthContextType {
  session: AuthSession | null
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (credentials: LoginCredentials) => Promise<AuthSession | null>
  logout: () => Promise<void>
  clearError: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const authRepository = useMemo(() => new ApiAuthRepository(), [])
  const loginUseCase = useMemo(() => new LoginUseCase(authRepository), [authRepository])

  const [session, setSession] = useState<AuthSession | null>(() => authRepository.getSavedSession())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Sincronizar estado inicial
    const saved = authRepository.getSavedSession()
    if (saved) {
      setSession(saved)
    }
  }, [authRepository])

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthSession | null> => {
      setIsLoading(true)
      setError(null)
      try {
        const newSession = await loginUseCase.execute(credentials)
        setSession(newSession)
        trackActivity('session_started', {
          section: 'login',
          token: newSession.token,
          leagueId: newSession.user?.league?.id,
          metadata: { source: 'login' },
        })
        setIsLoading(false)
        return newSession
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al iniciar sesión'
        setError(msg)
        setIsLoading(false)
        return null
      }
    },
    [loginUseCase]
  )

  const logout = useCallback(async () => {
    trackActivity('logout', {
      section: 'app',
      token: session?.token,
      leagueId: session?.user?.league?.id,
    })
    await authRepository.logout()
    setSession(null)
  }, [authRepository, session?.token, session?.user?.league?.id])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      isAuthenticated: Boolean(session?.token),
      isLoading,
      error,
      login,
      logout,
      clearError,
    }),
    [session, isLoading, error, login, logout, clearError]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
