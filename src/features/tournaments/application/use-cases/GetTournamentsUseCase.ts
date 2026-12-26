import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { Tournament } from '../../domain/entities/Tournament'

export class GetTournamentsUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(leagueIdOrToken: number | string, optionalToken?: string): Promise<Tournament[]> {
    let leagueId: number | undefined
    let token: string

    if (typeof leagueIdOrToken === 'number') {
      leagueId = leagueIdOrToken
      token = optionalToken || ''
    } else {
      token = leagueIdOrToken
    }

    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    return this.tournamentRepository.getTournaments(token, leagueId)
  }
}
