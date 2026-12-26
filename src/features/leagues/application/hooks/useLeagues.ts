import { useState, useEffect, useCallback, useMemo } from 'react'
import { League } from '../../domain/entities/League'
import { CreateLeagueData, UpdateLeagueData } from '../../domain/repositories/ILeagueRepository'
import { ApiLeagueRepository } from '../../infrastructure/repositories/ApiLeagueRepository'
import { GetMyLeagueUseCase } from '../use-cases/GetMyLeagueUseCase'
import { UpdateMyLeagueUseCase } from '../use-cases/UpdateMyLeagueUseCase'
import { GetLeaguesUseCase } from '../use-cases/GetLeaguesUseCase'
import { CreateLeagueUseCase } from '../use-cases/CreateLeagueUseCase'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

export function useLeagues() {
  const { session } = useAuth()
  const token = session?.token || ''

  const [myLeague, setMyLeague] = useState<League | null>(null)
  const [leagues, setLeagues] = useState<League[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isCreating, setIsCreating] = useState<boolean>(false)
  const [isUpdating, setIsUpdating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const repository = useMemo(() => new ApiLeagueRepository(), [])
  const getMyLeagueUseCase = useMemo(() => new GetMyLeagueUseCase(repository), [repository])
  const updateMyLeagueUseCase = useMemo(() => new UpdateMyLeagueUseCase(repository), [repository])
  const getLeaguesUseCase = useMemo(() => new GetLeaguesUseCase(repository), [repository])
  const createLeagueUseCase = useMemo(() => new CreateLeagueUseCase(repository), [repository])

  const fetchLeagues = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    setError(null)
    try {
      // 1. Intentar cargar la liga del usuario autenticado (/api/league)
      const userLeague = await getMyLeagueUseCase.execute(token)
      if (userLeague) {
        setMyLeague(userLeague)
        setLeagues([userLeague])
      } else {
        // Fallback a /api/leagues
        const list = await getLeaguesUseCase.execute(token)
        setLeagues(list)
        if (list.length > 0) {
          setMyLeague(list[0])
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar las ligas.'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [token, getMyLeagueUseCase, getLeaguesUseCase])

  useEffect(() => {
    fetchLeagues()
  }, [fetchLeagues])

  const updateMyLeague = useCallback(
    async (data: UpdateLeagueData): Promise<League | null> => {
      if (!token) {
        setError('No hay sesión activa para actualizar la liga.')
        return null
      }

      setIsUpdating(true)
      setError(null)
      try {
        const updated = await updateMyLeagueUseCase.execute(data, token)
        setMyLeague(updated)
        setLeagues((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
        return updated
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al actualizar la liga.'
        setError(msg)
        return null
      } finally {
        setIsUpdating(false)
      }
    },
    [token, updateMyLeagueUseCase]
  )

  const createLeague = useCallback(
    async (nameOrData: string | CreateLeagueData): Promise<League | null> => {
      if (!token) {
        setError('No hay sesión activa para crear la liga.')
        return null
      }

      setIsCreating(true)
      setError(null)
      try {
        const newLeague = await createLeagueUseCase.execute(nameOrData, token)
        setMyLeague(newLeague)
        setLeagues((prev) => [newLeague, ...prev])
        return newLeague
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al crear la liga.'
        setError(msg)
        return null
      } finally {
        setIsCreating(false)
      }
    },
    [token, createLeagueUseCase]
  )

  return {
    myLeague,
    leagues,
    isLoading,
    isCreating,
    isUpdating,
    error,
    fetchLeagues,
    updateMyLeague,
    createLeague,
    clearError: () => setError(null),
  }
}
