import { ILeagueRepository, CreateLeagueData } from '../../domain/repositories/ILeagueRepository'
import { League } from '../../domain/entities/League'

export class CreateLeagueUseCase {
  constructor(private readonly leagueRepository: ILeagueRepository) {}

  async execute(nameOrData: string | CreateLeagueData, token: string): Promise<League> {
    const name = typeof nameOrData === 'string' ? nameOrData.trim() : nameOrData.name.trim()

    if (!name) {
      throw new Error('El nombre de la liga es obligatorio.')
    }

    if (name.length < 3) {
      throw new Error('El nombre de la liga debe tener al menos 3 caracteres.')
    }

    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    return await this.leagueRepository.createLeague(nameOrData, token)
  }
}

