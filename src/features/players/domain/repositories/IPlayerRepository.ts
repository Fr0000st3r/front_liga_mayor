import { Player, CreatePlayerData, UpdatePlayerData } from '../entities/Player'

export interface IPlayerRepository {
  createPlayer(data: CreatePlayerData, token: string): Promise<Player>
  updatePlayer(playerId: number, data: UpdatePlayerData, token: string): Promise<Player>
  getPlayersByTeam(teamId: number, token: string): Promise<Player[]>
}

