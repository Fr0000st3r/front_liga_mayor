import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { TournamentStandings } from '../../domain/entities/Tournament'

export class GetStandingsUseCase {
  constructor(private readonly repository: ITournamentRepository) {}

  async execute(tournamentId: number, token: string): Promise<TournamentStandings> {
    if (!tournamentId || tournamentId <= 0) {
      throw new Error('El ID del torneo es inválido.')
    }
    if (!token) {
      throw new Error('Sesión no válida o expirada.')
    }

    return this.repository.getStandings(tournamentId, token)
  }
}
