import { TeamLogoVariants } from '../../../teams/domain/entities/Team'

export type TournamentType = 'knockout' | 'round_robin'
export type TournamentStatus = 'draft' | 'in_progress' | 'completed' | 'cancelled' | string

export interface TournamentTypeCatalog {
  id: number
  name: string
}

export interface TournamentStage {
  id: number
  tournamentTypeId?: number
  name: string
}

export interface TournamentCategory {
  id: number
  leagueId?: number
  name: string
  gender?: string | null
  minAge?: number | null
  maxAge?: number | null
  description?: string | null
  isActive?: boolean
}

export interface TournamentLeague {
  id: number
  name: string
  slug: string
  logoUrl?: string | null
  ownerId?: number
  isActive?: boolean
}

export interface TournamentTeam {
  id: number
  leagueId: number
  name: string
  logoUrl?: string | null
  logoVariants?: TeamLogoVariants | null
  dominantColor?: string | null
  isActive: boolean
  pivot?: {
    tournamentId: number
    teamId: number
    isActive: boolean
  }
}

export interface MatchTeam {
  id: number
  name: string
  logoUrl?: string | null
  logoVariants?: TeamLogoVariants | null
  dominantColor?: string | null
}

export interface TournamentMatch {
  id: number
  leagueId?: number
  tournamentId: number
  stageId?: number | null
  stage?: TournamentStage | null
  round: number
  teamLocalId: number
  teamVisitorId: number
  localScore?: number | null
  visitorScore?: number | null
  winnerTeamId?: number | null
  isDraw?: boolean
  penaltyWinnerTeamId?: number | null
  venueId?: number | null
  matchDate?: string | null
  status: 'pending' | 'in_progress' | 'finished' | 'cancelled' | string
  isFriendly?: boolean
  localTeam?: MatchTeam
  visitorTeam?: MatchTeam
  winnerTeam?: MatchTeam
  createdAt?: string
  updatedAt?: string
}

export interface GenerateFixtureResult {
  tournament: Tournament
  totalRounds: number
  totalMatches: number
  matches: TournamentMatch[]
}

export interface Tournament {
  id: number
  leagueId: number
  categoryId: number
  name: string
  tournamentTypeId: number
  tournamentType?: TournamentTypeCatalog
  currentStageId?: number
  currentStage?: TournamentStage
  type?: TournamentType
  hasReturnLeg: boolean
  hasPlayoffs?: boolean
  playoffTeamsCount?: number | null
  playoffHasReturnLeg?: boolean
  pointsPerWin?: number
  pointsPerDraw?: number
  pointsPerLoss?: number
  pointsPerPenaltyWin?: number
  status: TournamentStatus
  isActive: boolean
  league?: TournamentLeague
  category?: TournamentCategory
  teams?: TournamentTeam[]
  createdAt?: string
  updatedAt?: string
}

export interface CreateTournamentData {
  categoryId: number
  name: string
  tournamentTypeId: number
  hasReturnLeg?: boolean
  hasPlayoffs?: boolean
  playoffTeamsCount?: number | null
  playoffHasReturnLeg?: boolean
  pointsPerWin?: number
  pointsPerDraw?: number
  pointsPerLoss?: number
  pointsPerPenaltyWin?: number
}

export interface UpdateTournamentData {
  name?: string
  hasReturnLeg?: boolean
  hasPlayoffs?: boolean
  playoffTeamsCount?: number | null
  playoffHasReturnLeg?: boolean
}

export interface StandingRow {
  teamId: number
  teamName: string
  teamLogo?: string | null
  teamLogoVariants?: TeamLogoVariants | null
  teamDominantColor?: string | null
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
  effectiveness: number
  position: number
  isQualifiedForPlayoffs: boolean
}

export interface TournamentStandings {
  tournament: {
    id: number
    name: string
    status: string
    hasPlayoffs: boolean
    playoffTeamsCount: number
    playoffHasReturnLeg: boolean
    currentStage?: {
      id: number
      name: string
    } | null
  }
  totalTeams: number
  standings: StandingRow[]
}

export interface GeneratePlayoffsResult {
  tournament: Tournament
  stage: TournamentStage
  totalMatches: number
  matches: TournamentMatch[]
}

export interface DrawRoundResult {
  round: number
  totalMatches: number
  participatingTeamsCount: number
  hasDoubleMatch: boolean
  doubleMatchTeam?: { id: number }
  matches: TournamentMatch[]
}

export interface RoundsSummary {
  totalRoundsGenerated: number
  expectedRounds: number
  closedRounds: number
  pendingRounds: number
  activeRound: number
  isRegularFinished: boolean
  allPairsCompleted: boolean
  allTeamsEqualMatches: boolean
}

export interface TeamRoundsStatusDetail {
  round: number
  status: string
  isRest: boolean
}

export interface TeamRoundsStatus {
  teamId: number
  teamName: string
  totalTournamentRounds: number
  finishedTournamentRounds: number
  teamPlayedRounds: number
  teamPendingRounds: number
  roundsDetail: TeamRoundsStatusDetail[]
}


