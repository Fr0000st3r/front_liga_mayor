import { IVenueRepository } from '../../domain/repositories/IVenueRepository'
import { Venue } from '../../domain/entities/Venue'
import { CreateVenueResponseDto } from '../dtos/VenueDtos'
import { VenueMapper } from '../mappers/VenueMapper'
import { ENV } from '../../../../shared/config/env'

export class ApiVenueRepository implements IVenueRepository {
  private baseUrl: string

  constructor(baseUrl: string = ENV.API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async getVenues(token: string): Promise<Venue[]> {
    try {
      const response = await fetch(`${this.baseUrl}/venues`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || `Error al obtener las sedes (${response.status})`)
      }

      if (!data || !Array.isArray(data.data)) {
        return []
      }

      return data.data.map((item: any) => VenueMapper.toDomain(item))
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar las sedes.')
    }
  }

  async createVenue(
    addressOrLeagueId: string | number,
    addressOrToken: string,
    tokenOrLocationUrl?: string,
    locationUrl?: string
  ): Promise<Venue> {
    try {
      let address: string
      let token: string
      let locUrl: string | undefined
      let leagueId: number | undefined

      if (typeof addressOrLeagueId === 'number') {
        leagueId = addressOrLeagueId
        address = addressOrToken
        token = tokenOrLocationUrl || ''
        locUrl = locationUrl
      } else {
        address = addressOrLeagueId
        token = addressOrToken
        locUrl = tokenOrLocationUrl
      }

      const url = leagueId
        ? `${this.baseUrl}/leagues/${leagueId}/venues`
        : `${this.baseUrl}/venues`

      const payload: Record<string, unknown> = {
        address,
        location_url: locUrl || null,
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        if (data?.errors) {
          const firstError = Object.values(data.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(data?.message || `Error al guardar la sede (${response.status})`)
      }

      if (!data || !data.data) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      const res = data as CreateVenueResponseDto
      return VenueMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para registrar la sede.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al registrar la sede.')
    }
  }
}
