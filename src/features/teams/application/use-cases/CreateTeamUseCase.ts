import { ITeamRepository } from '../../domain/repositories/ITeamRepository'
import { Team } from '../../domain/entities/Team'

export class CreateTeamUseCase {
  constructor(private readonly teamRepository: ITeamRepository) {}

  async execute(
    name: string,
    leagueIdOrToken: number | string,
    optionalToken?: string
  ): Promise<Team> {
    const trimmedName = name.trim()

    if (!trimmedName) {
      throw new Error('El nombre del equipo es obligatorio.')
    }

    if (trimmedName.length < 2) {
      throw new Error('El nombre del equipo debe tener al menos 2 caracteres.')
    }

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

    return await this.teamRepository.createTeam(trimmedName, token, leagueId)
  }
}
