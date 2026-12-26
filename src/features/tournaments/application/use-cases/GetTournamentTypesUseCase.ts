import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
import { TournamentTypeCatalog } from '../../domain/entities/Tournament'

export class GetTournamentTypesUseCase {
  constructor(private tournamentRepository: ITournamentRepository) {}

  async execute(token: string): Promise<TournamentTypeCatalog[]> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }
    return this.tournamentRepository.getTournamentTypes(token)
  }
}
