import { useState, useMemo, useCallback, useEffect } from 'react'
import {
  Tournament,
  UpdateTournamentData,
  TournamentMatch,
  GenerateFixtureResult,
  TournamentStandings,
  GeneratePlayoffsResult,
  DrawRoundResult,
  RoundsSummary,
} from '../../domain/entities/Tournament'
import { ApiTournamentRepository } from '../../infrastructure/repositories/ApiTournamentRepository'
import { GetTournamentDetailUseCase } from '../use-cases/GetTournamentDetailUseCase'
import { AddTeamsToTournamentUseCase } from '../use-cases/AddTeamsToTournamentUseCase'
import { GenerateFixtureUseCase } from '../use-cases/GenerateFixtureUseCase'
import { DrawRoundUseCase } from '../use-cases/DrawRoundUseCase'
import { GetRoundsSummaryUseCase } from '../use-cases/GetRoundsSummaryUseCase'
import { GetMatchesUseCase } from '../use-cases/GetMatchesUseCase'
import { RecordMatchScoreUseCase } from '../use-cases/RecordMatchScoreUseCase'
import { GetStandingsUseCase } from '../use-cases/GetStandingsUseCase'
import { GeneratePlayoffsUseCase } from '../use-cases/GeneratePlayoffsUseCase'
import { UpdateTournamentUseCase } from '../use-cases/UpdateTournamentUseCase'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

export function useTournamentDetail(tournamentId?: number, teamIdFilter?: number) {
  const { session } = useAuth()
  const token = session?.token || ''

  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [matches, setMatches] = useState<TournamentMatch[]>([])
  const [standings, setStandings] = useState<TournamentStandings | null>(null)
  const [roundsSummary, setRoundsSummary] = useState<RoundsSummary | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isLoadingMatches, setIsLoadingMatches] = useState<boolean>(false)
  const [isLoadingStandings, setIsLoadingStandings] = useState<boolean>(false)
  const [isLoadingRoundsSummary, setIsLoadingRoundsSummary] = useState<boolean>(false)
  const [isAddingTeams, setIsAddingTeams] = useState<boolean>(false)
  const [isGeneratingFixture, setIsGeneratingFixture] = useState<boolean>(false)
  const [isDrawingRound, setIsDrawingRound] = useState<boolean>(false)
  const [isGeneratingPlayoffs, setIsGeneratingPlayoffs] = useState<boolean>(false)
  const [isRecordingScore, setIsRecordingScore] = useState<boolean>(false)
  const [isUpdating, setIsUpdating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const repository = useMemo(() => new ApiTournamentRepository(), [])
  const getDetailUseCase = useMemo(() => new GetTournamentDetailUseCase(repository), [repository])
  const addTeamsUseCase = useMemo(() => new AddTeamsToTournamentUseCase(repository), [repository])
  const generateFixtureUseCase = useMemo(() => new GenerateFixtureUseCase(repository), [repository])
  const drawRoundUseCase = useMemo(() => new DrawRoundUseCase(repository), [repository])
  const getRoundsSummaryUseCase = useMemo(() => new GetRoundsSummaryUseCase(repository), [repository])
  const getMatchesUseCase = useMemo(() => new GetMatchesUseCase(repository), [repository])
  const recordScoreUseCase = useMemo(() => new RecordMatchScoreUseCase(repository), [repository])
  const getStandingsUseCase = useMemo(() => new GetStandingsUseCase(repository), [repository])
  const generatePlayoffsUseCase = useMemo(() => new GeneratePlayoffsUseCase(repository), [repository])
  const updateTournamentUseCase = useMemo(() => new UpdateTournamentUseCase(repository), [repository])

  const fetchDetail = useCallback(async () => {
    if (!token || !tournamentId) return

    setIsLoading(true)
    setError(null)
    try {
      const data = await getDetailUseCase.execute(tournamentId, token)
      setTournament(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al obtener el detalle del torneo.'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [token, tournamentId, getDetailUseCase])

  const fetchMatches = useCallback(async (overrideTeamId?: number) => {
    if (!token || !tournamentId) return

    const effectiveTeamId = overrideTeamId !== undefined ? overrideTeamId : teamIdFilter

    setIsLoadingMatches(true)
    try {
      const data = await getMatchesUseCase.execute(tournamentId, token, effectiveTeamId)
      setMatches(data)
    } catch (err: unknown) {
      // Ignoramos error si aún no hay partidos generados
      const msg = err instanceof Error ? err.message : 'Error al obtener los partidos.'
      if (!msg.includes('404')) {
        setError(msg)
      }
    } finally {
      setIsLoadingMatches(false)
    }
  }, [token, tournamentId, teamIdFilter, getMatchesUseCase])

  const fetchStandings = useCallback(async () => {
    if (!token || !tournamentId) return

    setIsLoadingStandings(true)
    try {
      const data = await getStandingsUseCase.execute(tournamentId, token)
      setStandings(data)
    } catch (err: unknown) {
      // Ignorar si aún no hay tabla calculada
      const msg = err instanceof Error ? err.message : 'Error al obtener la tabla de posiciones.'
      if (!msg.includes('404')) {
        setError(msg)
      }
    } finally {
      setIsLoadingStandings(false)
    }
  }, [token, tournamentId, getStandingsUseCase])

  const fetchRoundsSummary = useCallback(async () => {
    if (!token || !tournamentId) return

    setIsLoadingRoundsSummary(true)
    try {
      const data = await getRoundsSummaryUseCase.execute(tournamentId, token)
      setRoundsSummary(data)
    } catch {
      // Ignorar si aún no hay jornadas sorteadas
    } finally {
      setIsLoadingRoundsSummary(false)
    }
  }, [token, tournamentId, getRoundsSummaryUseCase])

  useEffect(() => {
    fetchDetail()
    fetchStandings()
    fetchRoundsSummary()
  }, [fetchDetail, fetchStandings, fetchRoundsSummary])

  useEffect(() => {
    fetchMatches()
  }, [fetchMatches])

  const addTeams = useCallback(
    async (
      teamIds: number[],
      pastRoundsStrategy?: 'pending_matches' | 'loss_points' | null
    ): Promise<Tournament | null> => {
      if (!token || !tournamentId) {
        setError('Torneo o sesión inválida para inscribir equipos.')
        return null
      }

      setIsAddingTeams(true)
      setError(null)
      try {
        const updated = await addTeamsUseCase.execute(
          tournamentId,
          teamIds,
          token,
          pastRoundsStrategy
        )
        setTournament(updated)
        // Si el torneo ya tiene partidos o está en progreso, refrescamos el rol de juegos, la tabla y resumen de jornadas
        await Promise.all([fetchMatches(), fetchStandings(), fetchRoundsSummary()])
        return updated
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al agregar equipos al torneo.'
        setError(msg)
        return null
      } finally {
        setIsAddingTeams(false)
      }
    },
    [token, tournamentId, addTeamsUseCase, fetchMatches, fetchStandings, fetchRoundsSummary]
  )

  const drawRound = useCallback(
    async (teamIds: number[], oddTeamId?: number): Promise<DrawRoundResult | null> => {
      if (!token || !tournamentId) {
        setError('Torneo o sesión inválida para sortear la jornada.')
        return null
      }

      setIsDrawingRound(true)
      setError(null)
      try {
        const result = await drawRoundUseCase.execute(tournamentId, teamIds, token, oddTeamId)
        // Refrescamos partidos, detalle de torneo, tabla y resumen
        await Promise.all([fetchDetail(), fetchMatches(), fetchStandings(), fetchRoundsSummary()])
        return result
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al sortear la jornada.'
        setError(msg)
        return null
      } finally {
        setIsDrawingRound(false)
      }
    },
    [token, tournamentId, drawRoundUseCase, fetchDetail, fetchMatches, fetchStandings, fetchRoundsSummary]
  )

  const createFriendlyMatch = useCallback(
    async (teamLocalId: number, teamVisitorId: number, round: number): Promise<TournamentMatch | null> => {
      if (!token || !tournamentId || !repository.createFriendlyMatch) {
        setError('Torneo o sesión inválida para crear el partido amistoso.')
        return null
      }

      setIsDrawingRound(true)
      setError(null)
      try {
        const created = await repository.createFriendlyMatch(
          tournamentId,
          teamLocalId,
          teamVisitorId,
          round,
          token
        )
        await Promise.all([fetchMatches(), fetchRoundsSummary()])
        return created
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al crear el partido amistoso.'
        setError(msg)
        return null
      } finally {
        setIsDrawingRound(false)
      }
    },
    [token, tournamentId, repository, fetchMatches, fetchRoundsSummary]
  )

  const generateFixture = useCallback(
    async (allowDoubleMatch: boolean = false): Promise<GenerateFixtureResult | null> => {
      if (!token || !tournamentId) {
        setError('Torneo o sesión inválida para generar el rol de juegos.')
        return null
      }

      setIsGeneratingFixture(true)
      setError(null)
      try {
        const result = await generateFixtureUseCase.execute(tournamentId, token, allowDoubleMatch)
        setTournament(result.tournament)
        setMatches(result.matches)
        await Promise.all([fetchStandings(), fetchRoundsSummary()])
        return result
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al generar el rol de juegos.'
        setError(msg)
        return null
      } finally {
        setIsGeneratingFixture(false)
      }
    },
    [token, tournamentId, generateFixtureUseCase, fetchStandings, fetchRoundsSummary]
  )

  const recordScore = useCallback(
    async (
      matchId: number,
      localScore: number,
      visitorScore: number,
      penaltyWinnerTeamId?: number | null
    ): Promise<boolean> => {
      if (!token) {
        setError('Debes iniciar sesión para registrar el marcador.')
        return false
      }

      setIsRecordingScore(true)
      setError(null)
      try {
        const updatedMatch = await recordScoreUseCase.execute(
          matchId,
          localScore,
          visitorScore,
          token,
          penaltyWinnerTeamId
        )
        setMatches((prev) =>
          prev.map((m) => (m.id === updatedMatch.id ? updatedMatch : m))
        )
        // Refrescamos automáticamente la tabla de posiciones y resumen con el nuevo marcador
        await Promise.all([fetchStandings(), fetchRoundsSummary()])
        return true
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al registrar el marcador.'
        setError(msg)
        return false
      } finally {
        setIsRecordingScore(false)
      }
    },
    [token, recordScoreUseCase, fetchStandings, fetchRoundsSummary]
  )

  const generatePlayoffs = useCallback(async (): Promise<GeneratePlayoffsResult | null> => {
    if (!token || !tournamentId) {
      setError('Torneo o sesión inválida para generar la fase de liguilla.')
      return null
    }

    setIsGeneratingPlayoffs(true)
    setError(null)
    try {
      const result = await generatePlayoffsUseCase.execute(tournamentId, token)
      setTournament(result.tournament)
      // Refrescamos todos los partidos incluyendo los nuevos de liguilla
      await Promise.all([fetchMatches(), fetchStandings(), fetchRoundsSummary()])
      return result
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al generar la liguilla.'
      setError(msg)
      return null
    } finally {
      setIsGeneratingPlayoffs(false)
    }
  }, [token, tournamentId, generatePlayoffsUseCase, fetchMatches, fetchStandings, fetchRoundsSummary])

  const updateTournament = useCallback(
    async (data: UpdateTournamentData): Promise<Tournament | null> => {
      if (!token || !tournamentId) {
        setError('Torneo o sesión inválida para actualizar las reglas.')
        return null
      }

      setIsUpdating(true)
      setError(null)
      try {
        const updated = await updateTournamentUseCase.execute(tournamentId, data, token)
        setTournament(updated)
        await fetchStandings()
        return updated
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al actualizar las reglas del torneo.'
        setError(msg)
        return null
      } finally {
        setIsUpdating(false)
      }
    },
    [token, tournamentId, updateTournamentUseCase, fetchStandings]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    tournament,
    matches,
    standings,
    roundsSummary,
    isLoading,
    isLoadingMatches,
    isLoadingStandings,
    isLoadingRoundsSummary,
    isAddingTeams,
    isGeneratingFixture,
    isDrawingRound,
    isGeneratingPlayoffs,
    isRecordingScore,
    isUpdating,
    error,
    fetchDetail,
    fetchMatches,
    fetchStandings,
    fetchRoundsSummary,
    addTeams,
    drawRound,
    createFriendlyMatch,
    generateFixture,
    generatePlayoffs,
    recordScore,
    updateTournament,
    clearError,
  }
}

