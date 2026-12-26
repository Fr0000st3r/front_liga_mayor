import { Team } from '../entities/Team'

export interface ITeamRepository {
  getTeams(token: string, leagueId?: number): Promise<Team[]>
  createTeam(name: string, token: string, leagueId?: number): Promise<Team>
  getTeamsByLeague(leagueId: number, token: string): Promise<Team[]>
}
