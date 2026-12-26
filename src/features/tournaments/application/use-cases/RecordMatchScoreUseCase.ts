import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { TournamentMatch } from '../../domain/entities/Tournament'

export class RecordMatchScoreUseCase {
  constructor(private readonly repository: ITournamentRepository) {}

  async execute(
    matchId: number,
    localScore: number,
    visitorScore: number,
    token: string,
    penaltyWinnerTeamId?: number | null
  ): Promise<TournamentMatch> {
    if (!matchId || matchId <= 0) {
      throw new Error('El ID del partido es inválido.')
    }
    if (localScore < 0 || visitorScore < 0) {
      throw new Error('Los marcadores no pueden ser negativos.')
    }
    if (!Number.isInteger(localScore) || !Number.isInteger(visitorScore)) {
      throw new Error('Los marcadores deben ser números enteros.')
    }
    if (!token) {
      throw new Error('La sesión ha expirado o no estás autenticado.')
    }

    return this.repository.recordMatchScore(
      matchId,
      localScore,
      visitorScore,
      token,
      penaltyWinnerTeamId
    )
  }
}
