import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { Tournament, CreateTournamentData } from '../../domain/entities/Tournament'

export class CreateTournamentUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(data: CreateTournamentData, token: string): Promise<Tournament> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    if (!data.name || data.name.trim().length < 3) {
      throw new Error('El nombre del torneo debe tener al menos 3 caracteres.')
    }

    if (!data.categoryId) {
      throw new Error('La categoría del torneo es requerida.')
    }

    if (!data.tournamentTypeId) {
      throw new Error('El tipo de torneo es requerido.')
    }

    if (Number(data.tournamentTypeId) !== 1 && data.hasPlayoffs) {
      if (!data.playoffTeamsCount || ![2, 4, 8, 16].includes(Number(data.playoffTeamsCount))) {
        throw new Error('Debes seleccionar una cantidad válida de clasificados a liguilla (2, 4, 8 o 16).')
      }
    }

    return this.tournamentRepository.createTournament(data, token)
  }
}
