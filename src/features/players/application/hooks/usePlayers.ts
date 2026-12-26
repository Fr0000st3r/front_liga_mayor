import { useState, useCallback, useMemo, useEffect } from 'react'
import { Player, UpdatePlayerData } from '../../domain/entities/Player'
import { ApiPlayerRepository } from '../../infrastructure/repositories/ApiPlayerRepository'
import { CreatePlayerUseCase } from '../use-cases/CreatePlayerUseCase'
import { GetPlayersUseCase } from '../use-cases/GetPlayersUseCase'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

export function usePlayers(teamId?: number) {
  const { session } = useAuth()
  const token = session?.token || ''

  const [players, setPlayers] = useState<Player[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isCreating, setIsCreating] = useState<boolean>(false)
  const [isUpdating, setIsUpdating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const repository = useMemo(() => new ApiPlayerRepository(), [])
  const createPlayerUseCase = useMemo(() => new CreatePlayerUseCase(repository), [repository])
  const getPlayersUseCase = useMemo(() => new GetPlayersUseCase(repository), [repository])

  const fetchPlayers = useCallback(async () => {
    if (!token || !teamId) return

    setIsLoading(true)
    setError(null)
    try {
      const data = await getPlayersUseCase.execute(teamId, token)
      setPlayers(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar los jugadores.'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [token, teamId, getPlayersUseCase])

  useEffect(() => {
    fetchPlayers()
  }, [fetchPlayers])

  const addPlayer = useCallback(
    async (name: string, lastName: string, number: number): Promise<Player | null> => {
      if (!token || !teamId) {
        setError('Equipo o sesión inválida para registrar el jugador.')
        return null
      }

      setIsCreating(true)
      setError(null)
      try {
        const newPlayer = await createPlayerUseCase.execute(
          {
            name,
            lastName,
            number,
            teamId,
          },
          token
        )
        setPlayers((prev) => [newPlayer, ...prev])
        return newPlayer
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al registrar el jugador.'
        setError(msg)
        return null
      } finally {
        setIsCreating(false)
      }
    },
    [token, teamId, createPlayerUseCase]
  )

  const updatePlayer = useCallback(
    async (playerId: number, data: UpdatePlayerData): Promise<Player | null> => {
      if (!token) {
        setError('Sesión inválida para actualizar el jugador.')
        return null
      }

      setIsUpdating(true)
      setError(null)
      try {
        const updated = await repository.updatePlayer(playerId, data, token)
        setPlayers((prev) => prev.map((p) => (p.id === playerId ? updated : p)))
        return updated
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al actualizar el jugador.'
        setError(msg)
        return null
      } finally {
        setIsUpdating(false)
      }
    },
    [token, repository]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    players,
    isLoading,
    isCreating,
    isUpdating,
    error,
    addPlayer,
    updatePlayer,
    fetchPlayers,
    clearError,
  }
}
