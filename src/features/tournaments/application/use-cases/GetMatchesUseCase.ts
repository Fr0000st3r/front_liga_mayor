import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { TournamentMatch } from '../../domain/entities/Tournament'

export class GetMatchesUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(tournamentId: number, token: string, teamId?: number): Promise<TournamentMatch[]> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    if (!tournamentId) {
      throw new Error('El ID del torneo es requerido.')
    }

    return this.tournamentRepository.getMatches(tournamentId, token, teamId)
  }
}
