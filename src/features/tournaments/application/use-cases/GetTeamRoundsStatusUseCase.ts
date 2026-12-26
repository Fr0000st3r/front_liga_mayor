import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { TeamRoundsStatus } from '../../domain/entities/Tournament'

export class GetTeamRoundsStatusUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(
    tournamentId: number,
    teamId: number,
    token: string
  ): Promise<TeamRoundsStatus> {
    if (!tournamentId || tournamentId <= 0) {
      throw new Error('ID de torneo inválido.')
    }
    if (!teamId || teamId <= 0) {
      throw new Error('ID de equipo inválido.')
    }
    if (!token) {
      throw new Error('No se encontró un token de autenticación válido.')
    }

    return this.tournamentRepository.getTeamRoundsStatus(tournamentId, teamId, token)
  }
}
