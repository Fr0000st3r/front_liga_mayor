import { ILeagueRepository, UpdateLeagueData } from '../../domain/repositories/ILeagueRepository'
import { League } from '../../domain/entities/League'

export class UpdateMyLeagueUseCase {
  constructor(private readonly leagueRepository: ILeagueRepository) {}

  async execute(data: UpdateLeagueData, token: string): Promise<League> {
    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }
    return this.leagueRepository.updateMyLeague(data, token)
  }
}
