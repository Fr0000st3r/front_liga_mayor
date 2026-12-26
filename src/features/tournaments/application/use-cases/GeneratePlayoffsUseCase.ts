import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { GeneratePlayoffsResult } from '../../domain/entities/Tournament'

export class GeneratePlayoffsUseCase {
  constructor(private readonly repository: ITournamentRepository) {}

  async execute(tournamentId: number, token: string): Promise<GeneratePlayoffsResult> {
    if (!tournamentId || tournamentId <= 0) {
      throw new Error('El ID del torneo es inválido.')
    }
    if (!token) {
      throw new Error('Sesión no válida o expirada.')
    }

    return this.repository.generatePlayoffs(tournamentId, token)
  }
}
