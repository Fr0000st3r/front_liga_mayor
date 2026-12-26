import { RoundsSummary, Tournament, TournamentMatch, TournamentTeam } from '../entities/Tournament'

export interface RegularPhaseEvaluation {
  regularMatches: TournamentMatch[]
  playoffMatches: TournamentMatch[]
  hasPlayoffsGenerated: boolean
  expectedRounds: number
  isRegularFinished: boolean
  allPairsCompleted: boolean
  allTeamsEqualMatches: boolean
}

/**
 * Evalúa dinámicamente el progreso de la Fase Regular de un torneo:
 * - Calcula las jornadas requeridas según equipos activos inscritos y si es ida y vuelta.
 * - Verifica que todos los partidos de Fase Regular estén finalizados.
 * - Verifica que todos los equipos activos se hayan enfrentado al menos 1 vez (o 2 si es ida y vuelta).
 * - Verifica que todos los equipos activos hayan jugado el mismo número de partidos.
 */
export function evaluateRegularPhaseStatus(
  tournament: Tournament,
  matches: TournamentMatch[],
  roundsSummary?: RoundsSummary | null,
  enrolledTeams?: TournamentTeam[]
): RegularPhaseEvaluation {
  const regularMatches = matches.filter(
    (m) =>
      !m.isFriendly &&
      (!m.stage || m.stage.name?.toLowerCase().includes('regular') || m.stageId === 9)
  )
  const playoffMatches = matches.filter(
    (m) => m.stage && !m.stage.name?.toLowerCase().includes('regular') && m.stageId !== 9
  )
  const hasPlayoffsGenerated = playoffMatches.length > 0

  const teamsSource = enrolledTeams ?? tournament.teams ?? []
  const activeTeamIds = teamsSource
    .filter((team) => team.pivot?.isActive !== false)
    .map((team) => team.id)

  const teamCount = activeTeamIds.length
  const legs = tournament.hasReturnLeg ? 2 : 1
  const isKnockout =
    tournament.tournamentTypeId === 1 ||
    tournament.type === 'knockout' ||
    tournament.tournamentType?.name?.toLowerCase().includes('eliminación')

  let computedExpectedRounds = 0
  if (teamCount >= 2) {
    computedExpectedRounds = isKnockout
      ? Math.ceil(Math.log2(teamCount)) * legs
      : (teamCount % 2 === 0 ? teamCount - 1 : teamCount) * legs
  }

  const expectedRounds =
    roundsSummary && roundsSummary.expectedRounds > 0
      ? roundsSummary.expectedRounds
      : computedExpectedRounds

  const allRegularMatchesFinished =
    regularMatches.length > 0 && regularMatches.every((m) => m.status === 'finished')

  if (isKnockout) {
    return {
      regularMatches,
      playoffMatches,
      hasPlayoffsGenerated,
      expectedRounds,
      isRegularFinished: allRegularMatchesFinished,
      allPairsCompleted: allRegularMatchesFinished,
      allTeamsEqualMatches: allRegularMatchesFinished,
    }
  }

  const matchesPlayed = new Map<number, number>()
  activeTeamIds.forEach((id) => matchesPlayed.set(id, 0))
  const faceoffCounts = new Map<string, number>()

  for (const match of regularMatches) {
    if (match.status !== 'finished') continue
    if (matchesPlayed.has(match.teamLocalId)) {
      matchesPlayed.set(match.teamLocalId, (matchesPlayed.get(match.teamLocalId) ?? 0) + 1)
    }
    if (matchesPlayed.has(match.teamVisitorId)) {
      matchesPlayed.set(match.teamVisitorId, (matchesPlayed.get(match.teamVisitorId) ?? 0) + 1)
    }
    const key = `${Math.min(match.teamLocalId, match.teamVisitorId)}-${Math.max(match.teamLocalId, match.teamVisitorId)}`
    faceoffCounts.set(key, (faceoffCounts.get(key) ?? 0) + 1)
  }

  let allPairsCompleted = teamCount >= 2
  if (allPairsCompleted) {
    for (let i = 0; i < teamCount; i++) {
      for (let j = i + 1; j < teamCount; j++) {
        const a = activeTeamIds[i]
        const b = activeTeamIds[j]
        const key = `${Math.min(a, b)}-${Math.max(a, b)}`
        if ((faceoffCounts.get(key) ?? 0) < legs) {
          allPairsCompleted = false
          break
        }
      }
      if (!allPairsCompleted) break
    }
  }

  let allTeamsEqualMatches = false
  if (teamCount >= 2) {
    const counts = Array.from(matchesPlayed.values())
    const minPlayed = Math.min(...counts)
    const maxPlayed = Math.max(...counts)
    allTeamsEqualMatches = minPlayed > 0 && minPlayed === maxPlayed
  }

  const isRegularFinished =
    teamCount >= 2 &&
    allRegularMatchesFinished &&
    allPairsCompleted &&
    allTeamsEqualMatches

  return {
    regularMatches,
    playoffMatches,
    hasPlayoffsGenerated,
    expectedRounds,
    isRegularFinished,
    allPairsCompleted,
    allTeamsEqualMatches,
  }
}
