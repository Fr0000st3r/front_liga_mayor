import { ITeamRepository } from '../../domain/repositories/ITeamRepository'
import { Team } from '../../domain/entities/Team'

export class GetTeamsUseCase {
  constructor(private readonly teamRepository: ITeamRepository) {}

  async execute(leagueIdOrToken: number | string, optionalToken?: string): Promise<Team[]> {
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

    return await this.teamRepository.getTeams(token, leagueId)
  }
}
