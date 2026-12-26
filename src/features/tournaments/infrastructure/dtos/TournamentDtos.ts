import { TeamLogoVariants } from '../../../teams/domain/entities/Team'

export interface TournamentTypeCatalogDto {
  id: number
  name: string
  stages?: {
    id: number
    tournament_type_id: number
    name: string
  }[]
}

export interface TournamentStageDto {
  id: number
  tournament_type_id?: number
  name: string
}

export interface TournamentCategoryDto {
  id: number
  league_id?: number
  name: string
  gender?: string | null
  min_age?: number | null
  max_age?: number | null
  description?: string | null
  is_active?: boolean
}

export interface TournamentLeagueDto {
  id: number
  name: string
  slug: string
  logo_url?: string | null
  owner_id?: number
  is_active?: boolean
}

export interface TournamentTeamPivotDto {
  tournament_id: number
  team_id: number
  is_active: boolean
}

export interface TournamentTeamDto {
  id: number
  league_id: number
  name: string
  logo_url?: string | null
  logo_variants?: TeamLogoVariants | null
  dominant_color?: string | null
  is_active: boolean
  pivot?: TournamentTeamPivotDto
}

export interface MatchTeamDto {
  id: number
  name: string
  logo_url?: string | null
  logo_variants?: TeamLogoVariants | null
  dominant_color?: string | null
}

export interface TournamentMatchDto {
  id: number
  league_id?: number
  tournament_id: number
  stage_id?: number | null
  stage?: TournamentStageDto | null
  round: number
  team_local_id: number
  team_visitor_id: number
  local_score?: number | null
  visitor_score?: number | null
  winner_team_id?: number | null
  is_draw?: boolean
  penalty_winner_team_id?: number | null
  venue_id?: number | null
  match_date?: string | null
  status: string
  is_friendly?: boolean
  created_at?: string
  updated_at?: string
  local_team?: MatchTeamDto
  visitor_team?: MatchTeamDto
  winner_team?: MatchTeamDto
}

export interface TournamentDto {
  id: number
  league_id: number
  category_id: number
  name: string
  tournament_type_id: number
  tournament_type?: TournamentTypeCatalogDto
  current_stage_id?: number
  current_stage?: TournamentStageDto
  type?: 'knockout' | 'round_robin'
  has_return_leg: boolean
  has_playoffs?: boolean
  playoff_teams_count?: number | null
  playoff_has_return_leg?: boolean
  points_per_win?: number
  points_per_draw?: number
  points_per_loss?: number
  points_per_penalty_win?: number
  status: string
  is_active: boolean
  league?: TournamentLeagueDto
  category?: TournamentCategoryDto
  teams?: TournamentTeamDto[]
  created_at?: string
  updated_at?: string
}

export interface CreateTournamentRequestDto {
  category_id: number
  name: string
  tournament_type_id: number
  current_stage_id?: number
  has_return_leg?: boolean
  has_playoffs?: boolean
  playoff_teams_count?: number | null
  playoff_has_return_leg?: boolean
  points_per_win?: number
  points_per_draw?: number
  points_per_loss?: number
  points_per_penalty_win?: number
}

export interface CreateTournamentResponseDto {
  status: boolean
  message: string
  data: TournamentDto
}

export interface UpdateTournamentRequestDto {
  name?: string
  has_return_leg?: boolean
  has_playoffs?: boolean
  playoff_teams_count?: number | null
  playoff_has_return_leg?: boolean
}

export interface UpdateTournamentResponseDto {
  status: boolean
  message: string
  data: TournamentDto
}

export interface GetTournamentsResponseDto {
  status: boolean
  message: string
  data: TournamentDto[]
}

export interface GetTournamentDetailResponseDto {
  status: boolean
  message: string
  data: TournamentDto
}

export interface GetTournamentTypesResponseDto {
  status: boolean
  message: string
  data: TournamentTypeCatalogDto[]
}

export type PastRoundsStrategy = 'pending_matches' | 'loss_points'

export interface AddTeamsToTournamentRequestDto {
  team_ids?: number[]
  team_id?: number
  past_rounds_strategy?: PastRoundsStrategy | null
}

export interface AddTeamsToTournamentResponseDto {
  status: boolean
  message: string
  data: TournamentDto
}

export interface GenerateFixtureDataDto {
  tournament: TournamentDto
  total_rounds: number
  total_matches: number
  matches: TournamentMatchDto[]
}

export interface GenerateFixtureResponseDto {
  status: boolean
  message: string
  data: GenerateFixtureDataDto
}

export interface GetMatchesResponseDto {
  status: boolean
  message: string
  data: TournamentMatchDto[]
}

export interface RecordMatchScorePayload {
  local_score: number
  visitor_score: number
  penalty_winner_team_id?: number | null
}

export interface RecordMatchScoreApiResponse {
  status: boolean
  message: string
  data: TournamentMatchDto
}

export interface StandingRowDto {
  team_id: number
  team_name: string
  team_logo?: string | null
  team_logo_variants?: TeamLogoVariants | null
  team_dominant_color?: string | null
  played: number
  won: number
  drawn: number
  lost: number
  goals_for: number
  goals_against: number
  goal_difference: number
  points: number
  effectiveness: number
  position: number
  is_qualified_for_playoffs: boolean
}

export interface TournamentStandingsDataDto {
  tournament: {
    id: number
    name: string
    status: string
    has_playoffs: boolean
    playoff_teams_count: number
    playoff_has_return_leg: boolean
    current_stage?: {
      id: number
      name: string
    } | null
  }
  total_teams: number
  standings: StandingRowDto[]
}

export interface GetStandingsResponseDto {
  status: boolean
  message: string
  data: TournamentStandingsDataDto
}

export interface GeneratePlayoffsDataDto {
  tournament: TournamentDto
  stage: TournamentStageDto
  total_matches: number
  matches: TournamentMatchDto[]
}

export interface GeneratePlayoffsResponseDto {
  status: boolean
  message: string
  data: GeneratePlayoffsDataDto
}

export interface DrawRoundRequestDto {
  team_ids: number[]
  odd_team_id?: number
}

export interface DrawRoundDataDto {
  round: number
  total_matches: number
  participating_teams_count: number
  has_double_match: boolean
  double_match_team?: { id: number }
  matches?: TournamentMatchDto[]
}

export interface DrawRoundResponseDto {
  status: boolean
  message: string
  data: DrawRoundDataDto
}

export interface RoundsSummaryDataDto {
  total_rounds_generated: number
  expected_rounds?: number
  closed_rounds: number
  pending_rounds: number
  active_round: number
  is_regular_finished?: boolean
  all_pairs_completed?: boolean
  all_teams_equal_matches?: boolean
}

export interface RoundsSummaryResponseDto {
  status: boolean
  message: string
  data: RoundsSummaryDataDto
}

export interface TeamRoundsStatusDetailDto {
  round: number
  status: string
  is_rest: boolean
}

export interface TeamRoundsStatusDataDto {
  team_id: number
  team_name: string
  total_tournament_rounds: number
  finished_tournament_rounds: number
  team_played_rounds: number
  team_pending_rounds: number
  rounds_detail: TeamRoundsStatusDetailDto[]
}

export interface TeamRoundsStatusResponseDto {
  status: boolean
  message: string
  data: TeamRoundsStatusDataDto
}



