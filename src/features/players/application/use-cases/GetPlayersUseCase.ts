import { IPlayerRepository } from '../../domain/repositories/IPlayerRepository'
import { Player } from '../../domain/entities/Player'

export class GetPlayersUseCase {
  constructor(private playerRepository: IPlayerRepository) {}

  async execute(teamId: number, token: string): Promise<Player[]> {
    if (!teamId) {
      throw new Error('El ID del equipo es obligatorio.')
    }
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }
    return this.playerRepository.getPlayersByTeam(teamId, token)
  }
}
