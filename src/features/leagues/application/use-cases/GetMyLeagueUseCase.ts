import { ILeagueRepository } from '../../domain/repositories/ILeagueRepository'
import { League } from '../../domain/entities/League'

export class GetMyLeagueUseCase {
  constructor(private readonly leagueRepository: ILeagueRepository) {}

  async execute(token: string): Promise<League | null> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }
    return this.leagueRepository.getMyLeague(token)
  }
}
