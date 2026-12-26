import { useState, useEffect, useCallback, useMemo } from 'react'
import { Team } from '../../domain/entities/Team'
import { ApiTeamRepository } from '../../infrastructure/repositories/ApiTeamRepository'
import { GetTeamsUseCase } from '../use-cases/GetTeamsUseCase'
import { CreateTeamUseCase } from '../use-cases/CreateTeamUseCase'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

export function useTeams(leagueId?: number) {
  const { session } = useAuth()
  const token = session?.token || ''

  const [teams, setTeams] = useState<Team[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isCreating, setIsCreating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const repository = useMemo(() => new ApiTeamRepository(), [])
  const getTeamsUseCase = useMemo(() => new GetTeamsUseCase(repository), [repository])
  const createTeamUseCase = useMemo(() => new CreateTeamUseCase(repository), [repository])

  const fetchTeams = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    setError(null)
    try {
      const data = leagueId
        ? await getTeamsUseCase.execute(leagueId, token)
        : await getTeamsUseCase.execute(token)
      setTeams(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar los equipos.'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [token, leagueId, getTeamsUseCase])

  useEffect(() => {
    fetchTeams()
  }, [fetchTeams])

  const createTeam = useCallback(
    async (name: string): Promise<Team | null> => {
      if (!token) {
        setError('No hay sesión activa para crear el equipo.')
        return null
      }

      setIsCreating(true)
      setError(null)
      try {
        const newTeam = leagueId
          ? await createTeamUseCase.execute(name, leagueId, token)
          : await createTeamUseCase.execute(name, token)
        setTeams((prev) => [newTeam, ...prev])
        return newTeam
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al crear el equipo.'
        setError(msg)
        return null
      } finally {
        setIsCreating(false)
      }
    },
    [token, leagueId, createTeamUseCase]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    teams,
    isLoading,
    isCreating,
    error,
    fetchTeams,
    createTeam,
    clearError,
  }
}
