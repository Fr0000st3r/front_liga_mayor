import { useState, useCallback, useMemo, useEffect } from 'react'
import { Tournament, CreateTournamentData, TournamentTypeCatalog } from '../../domain/entities/Tournament'
import { ApiTournamentRepository } from '../../infrastructure/repositories/ApiTournamentRepository'
import { CreateTournamentUseCase } from '../use-cases/CreateTournamentUseCase'
import { GetTournamentsUseCase } from '../use-cases/GetTournamentsUseCase'
import { GetTournamentTypesUseCase } from '../use-cases/GetTournamentTypesUseCase'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

export function useTournaments(leagueId?: number) {
  const { session } = useAuth()
  const token = session?.token || ''

  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [tournamentTypes, setTournamentTypes] = useState<TournamentTypeCatalog[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isCreating, setIsCreating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const repository = useMemo(() => new ApiTournamentRepository(), [])
  const createTournamentUseCase = useMemo(() => new CreateTournamentUseCase(repository), [repository])
  const getTournamentsUseCase = useMemo(() => new GetTournamentsUseCase(repository), [repository])
  const getTournamentTypesUseCase = useMemo(() => new GetTournamentTypesUseCase(repository), [repository])

  const fetchTournamentTypes = useCallback(async () => {
    if (!token) return
    try {
      const types = await getTournamentTypesUseCase.execute(token)
      setTournamentTypes(types)
    } catch {
      // Si falla, el UI usará los IDs por defecto (1: Eliminación Directa, 2: Todos contra Todos)
    }
  }, [token, getTournamentTypesUseCase])

  const fetchTournaments = useCallback(async () => {
    if (!token) return

    setIsLoading(true)
    setError(null)
    try {
      const data = leagueId
        ? await getTournamentsUseCase.execute(leagueId, token)
        : await getTournamentsUseCase.execute(token)
      setTournaments(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar los torneos.'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [token, leagueId, getTournamentsUseCase])

  useEffect(() => {
    fetchTournaments()
  }, [fetchTournaments])

  useEffect(() => {
    fetchTournamentTypes()
  }, [fetchTournamentTypes])

  useEffect(() => {
    const handleTournamentsUpdated = () => {
      fetchTournaments()
    }
    window.addEventListener('lm-tournaments-updated', handleTournamentsUpdated)
    return () => window.removeEventListener('lm-tournaments-updated', handleTournamentsUpdated)
  }, [fetchTournaments])

  const createTournament = useCallback(
    async (data: CreateTournamentData): Promise<Tournament | null> => {
      if (!token) {
        setError('No hay sesión activa para registrar el torneo.')
        return null
      }

      setIsCreating(true)
      setError(null)
      try {
        const newTournament = await createTournamentUseCase.execute(data, token)
        setTournaments((prev) => [newTournament, ...prev])
        window.dispatchEvent(new CustomEvent('lm-tournaments-updated', { detail: newTournament }))
        return newTournament
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al registrar el torneo.'
        setError(msg)
        return null
      } finally {
        setIsCreating(false)
      }
    },
    [token, leagueId, createTournamentUseCase]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    tournaments,
    tournamentTypes,
    isLoading,
    isCreating,
    error,
    fetchTournaments,
    fetchTournamentTypes,
    createTournament,
    clearError,
  }
}
