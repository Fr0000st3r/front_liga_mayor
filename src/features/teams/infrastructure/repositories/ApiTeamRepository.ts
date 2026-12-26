import { ITeamRepository } from '../../domain/repositories/ITeamRepository'
import { Team } from '../../domain/entities/Team'
import { GetTeamsResponseDto, CreateTeamResponseDto } from '../dtos/TeamDtos'
import { TeamMapper } from '../mappers/TeamMapper'
import { ENV } from '../../../../shared/config/env'

export class ApiTeamRepository implements ITeamRepository {
  private baseUrl: string

  constructor(baseUrl: string = ENV.API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async getTeams(token: string, leagueId?: number): Promise<Team[]> {
    try {
      const url = leagueId
        ? `${this.baseUrl}/leagues/${leagueId}/teams`
        : `${this.baseUrl}/teams`

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || `Error al obtener equipos (${response.status})`)
      }

      if (!data || !Array.isArray(data.data)) {
        return []
      }

      const res = data as GetTeamsResponseDto
      return res.data.map((dto) => TeamMapper.toDomain(dto))
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para obtener los equipos.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al cargar los equipos.')
    }
  }

  async getTeamsByLeague(leagueId: number, token: string): Promise<Team[]> {
    return this.getTeams(token, leagueId)
  }

  async createTeam(
    name: string,
    token: string,
    leagueId?: number
  ): Promise<Team> {
    try {
      const payload: Record<string, unknown> = { name }
      if (leagueId) {
        payload.league_id = leagueId
      }

      const response = await fetch(`${this.baseUrl}/teams`, {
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
        throw new Error(data?.message || `Error al crear el equipo (${response.status})`)
      }

      if (!data || !data.data) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      const res = data as CreateTeamResponseDto
      return TeamMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para crear el equipo.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al crear el equipo.')
    }
  }
}
