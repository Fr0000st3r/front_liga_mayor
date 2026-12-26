import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { RoundsSummary } from '../../domain/entities/Tournament'

export class GetRoundsSummaryUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(tournamentId: number, token: string): Promise<RoundsSummary> {
    if (!tournamentId || tournamentId <= 0) {
      throw new Error('ID de torneo inválido.')
    }
    if (!token) {
      throw new Error('No se encontró un token de autenticación válido.')
    }

    return this.tournamentRepository.getRoundsSummary(tournamentId, token)
  }
}
