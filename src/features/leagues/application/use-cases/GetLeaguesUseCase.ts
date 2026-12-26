import { ILeagueRepository } from '../../domain/repositories/ILeagueRepository'
import { League } from '../../domain/entities/League'

export class GetLeaguesUseCase {
  constructor(private readonly leagueRepository: ILeagueRepository) {}

  async execute(token: string): Promise<League[]> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }
    return await this.leagueRepository.getLeagues(token)
  }
}
