import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { Tournament } from '../../domain/entities/Tournament'

export class AddTeamsToTournamentUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(
    tournamentId: number,
    teamIds: number[],
    token: string,
    pastRoundsStrategy?: 'pending_matches' | 'loss_points' | null
  ): Promise<Tournament> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    if (!tournamentId) {
      throw new Error('El ID del torneo es requerido.')
    }

    if (!teamIds || teamIds.length === 0) {
      throw new Error('Debes seleccionar al menos un equipo para agregar al torneo.')
    }

    return this.tournamentRepository.addTeamsToTournament(
      tournamentId,
      teamIds,
      token,
      pastRoundsStrategy
    )
  }
}
