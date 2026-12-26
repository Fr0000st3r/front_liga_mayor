import { ILeagueRepository, CreateLeagueData, UpdateLeagueData } from '../../domain/repositories/ILeagueRepository'
import { League } from '../../domain/entities/League'
import { GetLeaguesResponseDto, CreateLeagueResponseDto, LeagueDto } from '../dtos/LeagueDtos'
import { LeagueMapper } from '../mappers/LeagueMapper'
import { ENV } from '../../../../shared/config/env'

export class ApiLeagueRepository implements ILeagueRepository {
  private baseUrl: string

  constructor(baseUrl: string = ENV.API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async getMyLeague(token: string): Promise<League | null> {
    try {
      const response = await fetch(`${this.baseUrl}/league`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        if (response.status === 404) {
          return null
        }
        throw new Error(data?.message || `Error al obtener la liga (${response.status})`)
      }

      if (!data || !data.data) {
        return null
      }

      return LeagueMapper.toDomain(data.data as LeagueDto)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para obtener la liga.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al cargar la liga.')
    }
  }

  async updateMyLeague(data: UpdateLeagueData, token: string): Promise<League> {
    try {
      const response = await fetch(`${this.baseUrl}/league`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: data.name,
          description: data.description,
          logo: data.logo,
        }),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al actualizar la liga (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      return LeagueMapper.toDomain(responseData.data as LeagueDto)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para actualizar la liga.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al actualizar la liga.')
    }
  }

  async createLeague(nameOrData: string | CreateLeagueData, token: string): Promise<League> {
    try {
      const payload =
        typeof nameOrData === 'string'
          ? { name: nameOrData }
          : {
              name: nameOrData.name,
              description: nameOrData.description,
              logo: nameOrData.logo ?? null,
            }

      const response = await fetch(`${this.baseUrl}/leagues`, {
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
        throw new Error(data?.message || `Error al crear la liga (${response.status})`)
      }

      if (!data || !data.data) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      const res = data as CreateLeagueResponseDto
      return LeagueMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para crear la liga.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al crear la liga.')
    }
  }

  async getLeagues(token: string): Promise<League[]> {
    try {
      const response = await fetch(`${this.baseUrl}/leagues`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || `Error al obtener ligas (${response.status})`)
      }

      if (!data || !Array.isArray(data.data)) {
        return []
      }

      const res = data as GetLeaguesResponseDto
      return res.data.map((dto) => LeagueMapper.toDomain(dto))
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para obtener las ligas.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al cargar las ligas.')
    }
  }
}
