import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { DrawRoundResult } from '../../domain/entities/Tournament'

export class DrawRoundUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(
    tournamentId: number,
    teamIds: number[],
    token: string,
    oddTeamId?: number
  ): Promise<DrawRoundResult> {
    if (!tournamentId || tournamentId <= 0) {
      throw new Error('ID de torneo inválido.')
    }
    if (!Array.isArray(teamIds) || teamIds.length < 2) {
      throw new Error('Debes seleccionar al menos 2 equipos para sortear la jornada.')
    }
    if (!token) {
      throw new Error('No se encontró un token de autenticación válido.')
    }

    return this.tournamentRepository.drawRound(tournamentId, teamIds, token, oddTeamId)
  }
}
