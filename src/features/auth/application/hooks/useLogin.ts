import { useState, useCallback, useMemo } from 'react'
import { LoginCredentials } from '../../domain/entities/AuthCredentials'
import { AuthSession } from '../../domain/entities/AuthSession'
import { LoginUseCase } from '../use-cases/LoginUseCase'
import { ApiAuthRepository } from '../../infrastructure/repositories/ApiAuthRepository'

export interface UseLoginState {
  isLoading: boolean
  error: string | null
  session: AuthSession | null
}

export function useLogin() {
  const [state, setState] = useState<UseLoginState>(() => {
    const repo = new ApiAuthRepository()
    return {
      isLoading: false,
      error: null,
      session: repo.getSavedSession(),
    }
  })

  // We instantiate the use case with the repository
  const loginUseCase = useMemo(() => {
    const repository = new ApiAuthRepository()
    return new LoginUseCase(repository)
  }, [])

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthSession | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }))
      try {
        const session = await loginUseCase.execute(credentials)
        setState({
          isLoading: false,
          error: null,
          session,
        })
        return session
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : 'Error inesperado al iniciar sesión'
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }))
        return null
      }
    },
    [loginUseCase]
  )

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }))
  }, [])

  return {
    login,
    isLoading: state.isLoading,
    error: state.error,
    session: state.session,
    clearError,
  }
}
