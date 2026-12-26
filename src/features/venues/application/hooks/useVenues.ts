import { useState, useEffect, useCallback, useMemo } from 'react'
import { Venue } from '../../domain/entities/Venue'
import { ApiVenueRepository } from '../../infrastructure/repositories/ApiVenueRepository'
import { CreateVenueUseCase } from '../use-cases/CreateVenueUseCase'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

export function useVenues(leagueId?: number) {
  const { session } = useAuth()
  const token = session?.token || ''

  const [venues, setVenues] = useState<Venue[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [createdVenue, setCreatedVenue] = useState<Venue | null>(null)

  const repository = useMemo(() => new ApiVenueRepository(), [])
  const createVenueUseCase = useMemo(() => new CreateVenueUseCase(repository), [repository])

  const fetchVenues = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await repository.getVenues(token)
      setVenues(data)
    } catch {
      // Ignorar si el endpoint aún no tiene datos
    } finally {
      setIsLoading(false)
    }
  }, [token, repository])

  useEffect(() => {
    fetchVenues()
  }, [fetchVenues])

  const createVenue = useCallback(
    async (address: string, locationUrl?: string): Promise<Venue | null> => {
      if (!token) {
        setError('No hay sesión activa para guardar la sede.')
        return null
      }

      setIsSaving(true)
      setError(null)
      try {
        const venue = await createVenueUseCase.execute(address, token, locationUrl, leagueId)
        setCreatedVenue(venue)
        setVenues((prev) => [venue, ...prev])
        return venue
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al guardar la sede.'
        setError(msg)
        return null
      } finally {
        setIsSaving(false)
      }
    },
    [token, leagueId, createVenueUseCase]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    venues,
    isLoading,
    createVenue,
    isSaving,
    error,
    createdVenue,
    fetchVenues,
    clearError,
  }
}
