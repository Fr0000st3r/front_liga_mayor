import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { Tournament } from '../../domain/entities/Tournament'

export class GetTournamentDetailUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(tournamentId: number, token: string): Promise<Tournament> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    if (!tournamentId) {
      throw new Error('El ID del torneo es requerido.')
    }

    return this.tournamentRepository.getTournamentById(tournamentId, token)
  }
}
