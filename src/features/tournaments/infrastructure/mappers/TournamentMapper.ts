import {
  Tournament,
  TournamentTypeCatalog,
  TournamentMatch,
  GenerateFixtureResult,
  StandingRow,
  TournamentStandings,
  GeneratePlayoffsResult,
  DrawRoundResult,
  RoundsSummary,
  TeamRoundsStatus,
} from '../../domain/entities/Tournament'
import {
  TournamentDto,
  TournamentTypeCatalogDto,
  TournamentMatchDto,
  GenerateFixtureDataDto,
  StandingRowDto,
  TournamentStandingsDataDto,
  GeneratePlayoffsDataDto,
  DrawRoundDataDto,
  RoundsSummaryDataDto,
  TeamRoundsStatusDataDto,
} from '../dtos/TournamentDtos'

export class TournamentMapper {
  static toDomain(dto: TournamentDto): Tournament {
    const typeId = dto.tournament_type_id || (dto.type === 'knockout' ? 1 : 2)
    const typeName = dto.tournament_type?.name || (typeId === 1 ? 'Eliminación Directa' : 'Todos contra Todos')

    return {
      id: dto.id,
      leagueId: dto.league_id,
      categoryId: dto.category_id,
      name: dto.name,
      tournamentTypeId: typeId,
      tournamentType: {
        id: typeId,
        name: typeName,
      },
      currentStageId: dto.current_stage_id,
      currentStage: dto.current_stage
        ? {
            id: dto.current_stage.id,
            tournamentTypeId: dto.current_stage.tournament_type_id,
            name: dto.current_stage.name,
          }
        : undefined,
      type: typeId === 1 ? 'knockout' : 'round_robin',
      hasReturnLeg: Boolean(dto.has_return_leg),
      hasPlayoffs: Boolean(dto.has_playoffs),
      playoffTeamsCount: dto.playoff_teams_count,
      playoffHasReturnLeg: Boolean(dto.playoff_has_return_leg),
      pointsPerWin: dto.points_per_win,
      pointsPerDraw: dto.points_per_draw,
      pointsPerLoss: dto.points_per_loss,
      pointsPerPenaltyWin: dto.points_per_penalty_win,
      status: dto.status,
      isActive: Boolean(dto.is_active),
      league: dto.league
        ? {
            id: dto.league.id,
            name: dto.league.name,
            slug: dto.league.slug,
            logoUrl: dto.league.logo_url,
            ownerId: dto.league.owner_id,
            isActive: dto.league.is_active,
          }
        : undefined,
      category: dto.category
        ? {
            id: dto.category.id,
            leagueId: dto.category.league_id,
            name: dto.category.name,
            gender: dto.category.gender,
            minAge: dto.category.min_age,
            maxAge: dto.category.max_age,
            description: dto.category.description,
            isActive: dto.category.is_active,
          }
        : undefined,
      teams: Array.isArray(dto.teams)
        ? dto.teams.map((t) => ({
            id: t.id,
            leagueId: t.league_id,
            name: t.name,
            logoUrl: t.logo_url ?? null,
            logoVariants: t.logo_variants ?? null,
            dominantColor: t.dominant_color ?? null,
            isActive: Boolean(t.is_active),
            pivot: t.pivot
              ? {
                  tournamentId: t.pivot.tournament_id,
                  teamId: t.pivot.team_id,
                  isActive: Boolean(t.pivot.is_active),
                }
              : undefined,
          }))
        : [],
      createdAt: dto.created_at,
      updatedAt: dto.updated_at,
    }
  }

  static toCatalogDomain(dto: TournamentTypeCatalogDto): TournamentTypeCatalog {
    return {
      id: dto.id,
      name: dto.name,
    }
  }

  static toMatchDomain(dto: TournamentMatchDto): TournamentMatch {
    return {
      id: dto.id,
      leagueId: dto.league_id,
      tournamentId: dto.tournament_id,
      stageId: dto.stage_id,
      stage: dto.stage
        ? {
            id: dto.stage.id,
            name: dto.stage.name,
          }
        : null,
      round: dto.round,
      teamLocalId: dto.team_local_id,
      teamVisitorId: dto.team_visitor_id,
      localScore: dto.local_score,
      visitorScore: dto.visitor_score,
      winnerTeamId: dto.winner_team_id,
      isDraw: dto.is_draw,
      penaltyWinnerTeamId: dto.penalty_winner_team_id ?? null,
      venueId: dto.venue_id,
      matchDate: dto.match_date,
      status: dto.status,
      isFriendly: Boolean(dto.is_friendly),
      localTeam: dto.local_team
        ? {
            id: dto.local_team.id,
            name: dto.local_team.name,
            logoUrl: dto.local_team.logo_url,
            logoVariants: dto.local_team.logo_variants ?? null,
            dominantColor: dto.local_team.dominant_color ?? null,
          }
        : undefined,
      visitorTeam: dto.visitor_team
        ? {
            id: dto.visitor_team.id,
            name: dto.visitor_team.name,
            logoUrl: dto.visitor_team.logo_url,
            logoVariants: dto.visitor_team.logo_variants ?? null,
            dominantColor: dto.visitor_team.dominant_color ?? null,
          }
        : undefined,
      winnerTeam: dto.winner_team
        ? {
            id: dto.winner_team.id,
            name: dto.winner_team.name,
            logoUrl: dto.winner_team.logo_url,
            logoVariants: dto.winner_team.logo_variants ?? null,
            dominantColor: dto.winner_team.dominant_color ?? null,
          }
        : undefined,
      createdAt: dto.created_at,
      updatedAt: dto.updated_at,
    }
  }

  static toGenerateFixtureDomain(dto: GenerateFixtureDataDto): GenerateFixtureResult {
    return {
      tournament: this.toDomain(dto.tournament),
      totalRounds: dto.total_rounds,
      totalMatches: dto.total_matches,
      matches: Array.isArray(dto.matches) ? dto.matches.map(this.toMatchDomain) : [],
    }
  }

  static toStandingRowDomain(dto: StandingRowDto): StandingRow {
    return {
      teamId: dto.team_id,
      teamName: dto.team_name,
      teamLogo: dto.team_logo,
      teamLogoVariants: dto.team_logo_variants ?? null,
      teamDominantColor: dto.team_dominant_color ?? null,
      played: dto.played,
      won: dto.won,
      drawn: dto.drawn,
      lost: dto.lost,
      goalsFor: dto.goals_for,
      goalsAgainst: dto.goals_against,
      goalDifference: dto.goal_difference,
      points: dto.points,
      effectiveness: dto.effectiveness,
      position: dto.position,
      isQualifiedForPlayoffs: dto.is_qualified_for_playoffs,
    }
  }

  static toStandingsDomain(dto: TournamentStandingsDataDto): TournamentStandings {
    return {
      tournament: {
        id: dto.tournament.id,
        name: dto.tournament.name,
        status: dto.tournament.status,
        hasPlayoffs: dto.tournament.has_playoffs,
        playoffTeamsCount: dto.tournament.playoff_teams_count,
        playoffHasReturnLeg: dto.tournament.playoff_has_return_leg,
        currentStage: dto.tournament.current_stage
          ? {
              id: dto.tournament.current_stage.id,
              name: dto.tournament.current_stage.name,
            }
          : null,
      },
      totalTeams: dto.total_teams,
      standings: Array.isArray(dto.standings)
        ? dto.standings.map((s) => this.toStandingRowDomain(s))
        : [],
    }
  }

  static toGeneratePlayoffsDomain(dto: GeneratePlayoffsDataDto): GeneratePlayoffsResult {
    return {
      tournament: this.toDomain(dto.tournament),
      stage: {
        id: dto.stage.id,
        name: dto.stage.name,
      },
      totalMatches: dto.total_matches,
      matches: Array.isArray(dto.matches) ? dto.matches.map((m) => this.toMatchDomain(m)) : [],
    }
  }

  static toDrawRoundDomain(dto: DrawRoundDataDto): DrawRoundResult {
    return {
      round: dto.round,
      totalMatches: dto.total_matches,
      participatingTeamsCount: dto.participating_teams_count,
      hasDoubleMatch: dto.has_double_match,
      doubleMatchTeam: dto.double_match_team,
      matches: Array.isArray(dto.matches) ? dto.matches.map((m) => this.toMatchDomain(m)) : [],
    }
  }

  static toRoundsSummaryDomain(dto: RoundsSummaryDataDto): RoundsSummary {
    return {
      totalRoundsGenerated: dto.total_rounds_generated,
      expectedRounds: dto.expected_rounds ?? 0,
      closedRounds: dto.closed_rounds,
      pendingRounds: dto.pending_rounds,
      activeRound: dto.active_round,
      isRegularFinished: dto.is_regular_finished ?? false,
      allPairsCompleted: dto.all_pairs_completed ?? false,
      allTeamsEqualMatches: dto.all_teams_equal_matches ?? false,
    }
  }

  static toTeamRoundsStatusDomain(dto: TeamRoundsStatusDataDto): TeamRoundsStatus {
    return {
      teamId: dto.team_id,
      teamName: dto.team_name,
      totalTournamentRounds: dto.total_tournament_rounds,
      finishedTournamentRounds: dto.finished_tournament_rounds,
      teamPlayedRounds: dto.team_played_rounds,
      teamPendingRounds: dto.team_pending_rounds,
      roundsDetail: Array.isArray(dto.rounds_detail)
        ? dto.rounds_detail.map((r) => ({
            round: r.round,
            status: r.status,
            isRest: r.is_rest,
          }))
        : [],
    }
  }
}

