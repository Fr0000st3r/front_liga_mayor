import { IPlayerRepository } from '../../domain/repositories/IPlayerRepository'
import { Player, CreatePlayerData, UpdatePlayerData } from '../../domain/entities/Player'
import { CreatePlayerResponseDto, GetPlayersResponseDto } from '../dtos/PlayerDtos'
import { PlayerMapper } from '../mappers/PlayerMapper'
import { ENV } from '../../../../shared/config/env'

export class ApiPlayerRepository implements IPlayerRepository {
  private baseUrl: string

  constructor(baseUrl: string = ENV.API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async getPlayersByTeam(teamId: number, token: string): Promise<Player[]> {
    try {
      const response = await fetch(`${this.baseUrl}/teams/${teamId}/players`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(responseData?.message || `Error al obtener jugadores (${response.status})`)
      }

      if (!responseData || !Array.isArray(responseData.data)) {
        return []
      }

      const res = responseData as GetPlayersResponseDto
      return res.data.map(PlayerMapper.toDomain)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para obtener los jugadores.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al obtener los jugadores.')
    }
  }


  async createPlayer(data: CreatePlayerData, token: string): Promise<Player> {
    try {
      const formData = new FormData()
      formData.append('name', data.name)
      formData.append('last_name', data.lastName)
      formData.append('number', String(Number(data.number)))
      formData.append('team_id', String(Number(data.teamId)))
      if (data.birthDate) {
        formData.append('birth_date', data.birthDate)
      }
      if (data.photo) {
        formData.append('photo', data.photo)
      }

      const response = await fetch(`${this.baseUrl}/players`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al registrar el jugador (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      const res = responseData as CreatePlayerResponseDto
      return PlayerMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para registrar el jugador.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al registrar el jugador.')
    }
  }

  async updatePlayer(playerId: number, data: UpdatePlayerData, token: string): Promise<Player> {
    try {
      const formData = new FormData()
      if (data.name !== undefined) formData.append('name', data.name)
      if (data.lastName !== undefined) formData.append('last_name', data.lastName)
      if (data.number !== undefined) formData.append('number', String(Number(data.number)))
      if (data.birthDate !== undefined) formData.append('birth_date', data.birthDate)
      if (data.photo) formData.append('photo', data.photo)

      const response = await fetch(`${this.baseUrl}/players/${playerId}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al actualizar el jugador (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      const res = responseData as CreatePlayerResponseDto
      return PlayerMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para actualizar el jugador.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al actualizar el jugador.')
    }
  }
}
