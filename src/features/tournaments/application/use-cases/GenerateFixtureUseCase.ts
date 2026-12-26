import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { GenerateFixtureResult } from '../../domain/entities/Tournament'

export class GenerateFixtureUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(
    tournamentId: number,
    token: string,
    allowDoubleMatch: boolean = false
  ): Promise<GenerateFixtureResult> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    if (!tournamentId) {
      throw new Error('El ID del torneo es requerido.')
    }

    return this.tournamentRepository.generateFixture(tournamentId, token, allowDoubleMatch)
  }
}
