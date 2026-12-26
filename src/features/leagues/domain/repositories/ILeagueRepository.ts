import { League } from '../entities/League'

export interface CreateLeagueData {
  name: string
  description?: string
  logo?: string | null
}

export interface UpdateLeagueData {
  name?: string
  description?: string
  logo?: string | null
}

export interface ILeagueRepository {
  getMyLeague(token: string): Promise<League | null>
  updateMyLeague(data: UpdateLeagueData, token: string): Promise<League>
  createLeague(nameOrData: string | CreateLeagueData, token: string): Promise<League>
  getLeagues(token: string): Promise<League[]>
}
