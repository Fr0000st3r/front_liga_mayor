import { ITournamentRepository } from '../../domain/repositories/ITournamentRepository'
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
} from '../../domain/entities/Tournament'
import {
  CreateTournamentRequestDto,
  CreateTournamentResponseDto,
  UpdateTournamentRequestDto,
  UpdateTournamentResponseDto,
  GetTournamentsResponseDto,
  GetTournamentDetailResponseDto,
  GetTournamentTypesResponseDto,
  AddTeamsToTournamentResponseDto,
  GenerateFixtureResponseDto,
  GetMatchesResponseDto,
  RecordMatchScorePayload,
  RecordMatchScoreApiResponse,
  GetStandingsResponseDto,
  GeneratePlayoffsResponseDto,
  DrawRoundResponseDto,
  RoundsSummaryResponseDto,
  TeamRoundsStatusResponseDto,
} from '../dtos/TournamentDtos'
import { TournamentMapper } from '../mappers/TournamentMapper'
import { ENV } from '../../../../shared/config/env'

export class ApiTournamentRepository implements ITournamentRepository {
  private baseUrl: string

  constructor(baseUrl: string = ENV.API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async getTournamentTypes(token: string): Promise<TournamentTypeCatalog[]> {
    try {
      const response = await fetch(`${this.baseUrl}/tournament-types`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(responseData?.message || `Error al obtener tipos de torneo (${response.status})`)
      }

      if (!responseData || !Array.isArray(responseData.data)) {
        return []
      }

      const res = responseData as GetTournamentTypesResponseDto
      return res.data.map(TournamentMapper.toCatalogDomain)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para obtener los tipos de torneo.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al obtener los tipos de torneo.')
    }
  }

  async createTournament(data: CreateTournamentData, token: string): Promise<Tournament> {
    try {
      const isKnockout = Number(data.tournamentTypeId) === 1
      const payload: CreateTournamentRequestDto = {
        category_id: Number(data.categoryId),
        name: data.name,
        tournament_type_id: Number(data.tournamentTypeId),
        has_return_leg: data.hasReturnLeg ?? false,
      }

      if (!isKnockout) {
        payload.has_playoffs = data.hasPlayoffs ?? false
        if (data.hasPlayoffs) {
          payload.playoff_teams_count = data.playoffTeamsCount ? Number(data.playoffTeamsCount) : null
          payload.playoff_has_return_leg = data.playoffHasReturnLeg ?? false
        }
        if (data.pointsPerWin !== undefined) payload.points_per_win = Number(data.pointsPerWin)
        if (data.pointsPerDraw !== undefined) payload.points_per_draw = Number(data.pointsPerDraw)
        if (data.pointsPerLoss !== undefined) payload.points_per_loss = Number(data.pointsPerLoss)
        if (data.pointsPerPenaltyWin !== undefined) {
          payload.points_per_penalty_win = Number(data.pointsPerPenaltyWin)
        }
      }

      const response = await fetch(`${this.baseUrl}/tournaments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al crear el torneo (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene datos del torneo.')
      }

      const res = responseData as CreateTournamentResponseDto
      return TournamentMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para crear el torneo.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al crear el torneo.')
    }
  }

  async updateTournament(
    tournamentId: number,
    data: UpdateTournamentData,
    token: string
  ): Promise<Tournament> {
    try {
      const payload: UpdateTournamentRequestDto = {}
      if (data.name !== undefined) payload.name = data.name
      if (data.hasReturnLeg !== undefined) payload.has_return_leg = data.hasReturnLeg
      if (data.hasPlayoffs !== undefined) payload.has_playoffs = data.hasPlayoffs
      if (data.playoffTeamsCount !== undefined) payload.playoff_teams_count = data.playoffTeamsCount
      if (data.playoffHasReturnLeg !== undefined) {
        payload.playoff_has_return_leg = data.playoffHasReturnLeg
      }

      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(
          responseData?.message || `Error al actualizar el torneo (${response.status})`
        )
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene datos del torneo.')
      }

      const res = responseData as UpdateTournamentResponseDto
      return TournamentMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para actualizar el torneo.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al actualizar el torneo.')
    }
  }

  async getTournaments(token: string, leagueId?: number): Promise<Tournament[]> {
    try {
      const url = leagueId
        ? `${this.baseUrl}/leagues/${leagueId}/tournaments`
        : `${this.baseUrl}/tournaments`

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(responseData?.message || `Error al obtener torneos (${response.status})`)
      }

      if (!responseData || !Array.isArray(responseData.data)) {
        return []
      }

      const res = responseData as GetTournamentsResponseDto
      return res.data.map(TournamentMapper.toDomain)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para consultar los torneos.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar los torneos.')
    }
  }

  async getTournamentsByLeague(leagueId: number, token: string): Promise<Tournament[]> {
    return this.getTournaments(token, leagueId)
  }

  async getTournamentTeams(tournamentId: number, token: string): Promise<TournamentTeam[]> {
    try {
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/teams`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(responseData?.message || `Error al obtener equipos del torneo (${response.status})`)
      }

      if (!responseData || !Array.isArray(responseData.data)) {
        return []
      }

      return responseData.data.map((item: any) => ({
        id: Number(item.id),
        leagueId: Number(item.league_id || item.leagueId || 0),
        name: String(item.name || ''),
        isActive: Boolean(item.is_active ?? item.isActive ?? true),
      }))
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar los equipos del torneo.')
    }
  }

  async getTournamentById(tournamentId: number, token: string): Promise<Tournament> {
    try {
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(responseData?.message || `Error al obtener detalle del torneo (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene los datos del torneo.')
      }

      const res = responseData as GetTournamentDetailResponseDto
      return TournamentMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para consultar el detalle del torneo.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar el detalle del torneo.')
    }
  }

  async addTeamsToTournament(
    tournamentId: number,
    teamIds: number[],
    token: string,
    pastRoundsStrategy?: 'pending_matches' | 'loss_points' | null
  ): Promise<Tournament> {
    try {
      const payload: Record<string, unknown> =
        teamIds.length === 1 ? { team_id: teamIds[0] } : { team_ids: teamIds }

      if (pastRoundsStrategy) {
        payload.past_rounds_strategy = pastRoundsStrategy
      }

      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/teams`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al agregar equipos al torneo (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene los datos del torneo actualizados.')
      }

      const res = responseData as AddTeamsToTournamentResponseDto
      return TournamentMapper.toDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para agregar equipos al torneo.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al agregar equipos al torneo.')
    }
  }

  async generateFixture(tournamentId: number, token: string, allowDoubleMatch: boolean = false): Promise<GenerateFixtureResult> {
    try {
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/generate-fixture`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ allow_double_match: allowDoubleMatch }),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al generar rol de juegos (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene los datos del rol de juegos.')
      }

      const res = responseData as GenerateFixtureResponseDto
      return TournamentMapper.toGenerateFixtureDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para generar el rol de juegos.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al generar el rol de juegos.')
    }
  }

  async getMatches(tournamentId: number, token: string, teamId?: number): Promise<TournamentMatch[]> {
    try {
      const query = teamId ? `?team_id=${encodeURIComponent(String(teamId))}` : ''
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/matches${query}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(responseData?.message || `Error al obtener partidos del torneo (${response.status})`)
      }

      if (!responseData || !Array.isArray(responseData.data)) {
        return []
      }

      const res = responseData as GetMatchesResponseDto
      return res.data.map(TournamentMapper.toMatchDomain)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para consultar los partidos.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar los partidos.')
    }
  }

  async recordMatchScore(
    matchId: number,
    localScore: number,
    visitorScore: number,
    token: string,
    penaltyWinnerTeamId?: number | null
  ): Promise<TournamentMatch> {
    try {
      const payload: RecordMatchScorePayload = {
        local_score: localScore,
        visitor_score: visitorScore,
        penalty_winner_team_id:
          localScore === visitorScore ? (penaltyWinnerTeamId ?? null) : null,
      }

      const response = await fetch(`${this.baseUrl}/matches/${matchId}/score`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al registrar marcador (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene los datos del partido.')
      }

      const res = responseData as RecordMatchScoreApiResponse
      return TournamentMapper.toMatchDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para registrar el marcador.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al registrar el marcador.')
    }
  }

  async getStandings(tournamentId: number, token: string): Promise<TournamentStandings> {
    try {
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/standings`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          responseData?.message || `Error al obtener tabla de posiciones (${response.status})`
        )
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene los datos de la tabla de posiciones.')
      }

      const res = responseData as GetStandingsResponseDto
      return TournamentMapper.toStandingsDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para consultar la tabla de posiciones.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar la tabla de posiciones.')
    }
  }

  async generatePlayoffs(tournamentId: number, token: string): Promise<GeneratePlayoffsResult> {
    try {
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/generate-playoffs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(
          responseData?.message || `Error al generar la fase de liguilla (${response.status})`
        )
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene los datos de la liguilla generada.')
      }

      const res = responseData as GeneratePlayoffsResponseDto
      return TournamentMapper.toGeneratePlayoffsDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para generar la liguilla.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al generar la fase de liguilla.')
    }
  }

  async createFriendlyMatch(
    tournamentId: number,
    teamLocalId: number,
    teamVisitorId: number,
    round: number,
    token: string
  ): Promise<TournamentMatch> {
    try {
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/friendly-matches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          team_local_id: teamLocalId,
          team_visitor_id: teamVisitorId,
          round,
        }),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al crear partido amistoso (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene el partido amistoso creado.')
      }

      return TournamentMapper.toMatchDomain(responseData.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para crear el partido amistoso.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al crear el partido amistoso.')
    }
  }

  async drawRound(
    tournamentId: number,
    teamIds: number[],
    token: string,
    oddTeamId?: number
  ): Promise<DrawRoundResult> {
    try {
      const payload: Record<string, unknown> = {
        team_ids: teamIds,
      }
      if (oddTeamId !== undefined && oddTeamId !== null) {
        payload.odd_team_id = oddTeamId
      }

      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/draw-round`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(responseData?.message || `Error al sortear la jornada (${response.status})`)
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene los datos de la jornada sorteada.')
      }

      const res = responseData as DrawRoundResponseDto
      return TournamentMapper.toDrawRoundDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para sortear la jornada.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al sortear la jornada.')
    }
  }

  async getRoundsSummary(tournamentId: number, token: string): Promise<RoundsSummary> {
    try {
      const response = await fetch(`${this.baseUrl}/tournaments/${tournamentId}/rounds-summary`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          responseData?.message || `Error al obtener el resumen de jornadas (${response.status})`
        )
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene el resumen de jornadas.')
      }

      const res = responseData as RoundsSummaryResponseDto
      return TournamentMapper.toRoundsSummaryDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor para consultar el resumen de jornadas.')
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar el resumen de jornadas.')
    }
  }

  async getTeamRoundsStatus(
    tournamentId: number,
    teamId: number,
    token: string
  ): Promise<TeamRoundsStatus> {
    try {
      const response = await fetch(
        `${this.baseUrl}/tournaments/${tournamentId}/rounds/${teamId}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          responseData?.message || `Error al obtener el estado de jornadas del equipo (${response.status})`
        )
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no contiene el estado de jornadas del equipo.')
      }

      const res = responseData as TeamRoundsStatusResponseDto
      return TournamentMapper.toTeamRoundsStatusDomain(res.data)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error(
            'No se pudo conectar con el servidor para consultar el estado de jornadas del equipo.'
          )
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al consultar el estado de jornadas del equipo.')
    }
  }
}



