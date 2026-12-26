import {
  Tournament,
  CreateTournamentData,
  UpdateTournamentData,
  TournamentTypeCatalog,
  TournamentMatch,
  TournamentTeam,
  GenerateFixtureResult,
  TournamentStandings,
  GeneratePlayoffsResult,
  DrawRoundResult,
  RoundsSummary,
  TeamRoundsStatus,
} from '../entities/Tournament'

export interface ITournamentRepository {
  getTournaments(token: string, leagueId?: number): Promise<Tournament[]>
  getTournamentsByLeague(leagueId: number, token: string): Promise<Tournament[]>
  getTournamentById(tournamentId: number, token: string): Promise<Tournament>
  getTournamentTypes(token: string): Promise<TournamentTypeCatalog[]>
  getTournamentTeams?(tournamentId: number, token: string): Promise<TournamentTeam[]>
  createTournament(data: CreateTournamentData, token: string): Promise<Tournament>
  updateTournament(tournamentId: number, data: UpdateTournamentData, token: string): Promise<Tournament>
  addTeamsToTournament(
    tournamentId: number,
    teamIds: number[],
    token: string,
    pastRoundsStrategy?: 'pending_matches' | 'loss_points' | null
  ): Promise<Tournament>
  generateFixture(tournamentId: number, token: string, allowDoubleMatch?: boolean): Promise<GenerateFixtureResult>
  drawRound(tournamentId: number, teamIds: number[], token: string, oddTeamId?: number): Promise<DrawRoundResult>
  createFriendlyMatch?(
    tournamentId: number,
    teamLocalId: number,
    teamVisitorId: number,
    round: number,
    token: string
  ): Promise<TournamentMatch>
  getRoundsSummary(tournamentId: number, token: string): Promise<RoundsSummary>
  getTeamRoundsStatus(tournamentId: number, teamId: number, token: string): Promise<TeamRoundsStatus>
  getMatches(tournamentId: number, token: string, teamId?: number): Promise<TournamentMatch[]>
  recordMatchScore(
    matchId: number,
    localScore: number,
    visitorScore: number,
    token: string,
    penaltyWinnerTeamId?: number | null
  ): Promise<TournamentMatch>
  getStandings(tournamentId: number, token: string): Promise<TournamentStandings>
  generatePlayoffs(tournamentId: number, token: string): Promise<GeneratePlayoffsResult>
}

