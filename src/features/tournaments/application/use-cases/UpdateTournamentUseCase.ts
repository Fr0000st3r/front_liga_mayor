import { Tournament, UpdateTournamentData } from '../../domain/entities/Tournament'
import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'

export class UpdateTournamentUseCase {
  constructor(private readonly tournamentRepository: ITournamentRepository) {}

  async execute(tournamentId: number, data: UpdateTournamentData, token: string): Promise<Tournament> {
    if (!token) {
      throw new Error('No hay una sesión activa para actualizar el torneo.')
    }

    if (data.name !== undefined && data.name.trim().length < 3) {
      throw new Error('El nombre del torneo debe tener al menos 3 caracteres.')
    }

    if (data.hasPlayoffs && !data.playoffTeamsCount) {
      throw new Error('Debes especificar el número de equipos que pasan a liguilla.')
    }

    return this.tournamentRepository.updateTournament(
      tournamentId,
      {
        ...data,
        name: data.name !== undefined ? data.name.trim() : undefined,
      },
      token
    )
  }
}
