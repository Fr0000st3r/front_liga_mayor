import { IPlayerRepository } from '../../domain/repositories/IPlayerRepository'
import { Player, CreatePlayerData } from '../../domain/entities/Player'

export class CreatePlayerUseCase {
  constructor(private readonly playerRepository: IPlayerRepository) {}

  async execute(data: CreatePlayerData, token: string): Promise<Player> {
    const trimmedName = data.name.trim()
    const trimmedLastName = data.lastName.trim()
    const num = Number(data.number)

    if (!trimmedName) {
      throw new Error('El nombre del jugador es obligatorio.')
    }

    if (!trimmedLastName) {
      throw new Error('El apellido del jugador es obligatorio.')
    }

    if (isNaN(num) || num < 1 || num > 999) {
      throw new Error('Ingresa un número de camiseta válido (1 - 999).')
    }

    if (!data.teamId) {
      throw new Error('ID del equipo requerido.')
    }

    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    return await this.playerRepository.createPlayer(
      {
        name: trimmedName,
        lastName: trimmedLastName,
        number: num,
        teamId: data.teamId,
      },
      token
    )
  }
}
