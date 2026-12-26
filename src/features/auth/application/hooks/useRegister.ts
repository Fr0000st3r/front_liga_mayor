import { useState, useCallback, useMemo } from 'react'
import { RegisterData } from '../../domain/entities/RegisterData'
import { User } from '../../domain/entities/User'
import { RegisterUseCase } from '../use-cases/RegisterUseCase'
import { ApiAuthRepository } from '../../infrastructure/repositories/ApiAuthRepository'

export interface UseRegisterState {
  isLoading: boolean
  error: string | null
  registeredUser: User | null
}

export function useRegister() {
  const [state, setState] = useState<UseRegisterState>({
    isLoading: false,
    error: null,
    registeredUser: null,
  })

  const registerUseCase = useMemo(() => {
    const repository = new ApiAuthRepository()
    return new RegisterUseCase(repository)
  }, [])

  const register = useCallback(
    async (data: RegisterData): Promise<User | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }))
      try {
        const user = await registerUseCase.execute(data)
        setState({
          isLoading: false,
          error: null,
          registeredUser: user,
        })
        return user
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : 'Error inesperado al registrar la cuenta.'
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }))
        return null
      }
    },
    [registerUseCase]
  )

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }))
  }, [])

  return {
    register,
    isLoading: state.isLoading,
    error: state.error,
    registeredUser: state.registeredUser,
    clearError,
  }
}
