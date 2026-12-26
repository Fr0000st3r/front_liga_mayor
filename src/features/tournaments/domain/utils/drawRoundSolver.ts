import { TournamentMatch } from '../entities/Tournament'

/**
 * Construye el mapa de enfrentamientos previos entre pares de equipos (excluye amistosos).
 */
export function buildFaceoffCounts(matches: TournamentMatch[]): Map<string, number> {
  const faceoffCount = new Map<string, number>()
  for (const m of matches) {
    if (m.isFriendly) continue
    const key = `${Math.min(m.teamLocalId, m.teamVisitorId)}-${Math.max(m.teamLocalId, m.teamVisitorId)}`
    faceoffCount.set(key, (faceoffCount.get(key) ?? 0) + 1)
  }
  return faceoffCount
}

function solveEvenPairingsList(
  remainingTeams: number[],
  faceoffCount: Map<string, number>,
  maxFaceoffs: number
): Array<[number, number]> | null {
  if (remainingTeams.length === 0) return []

  const candidates = new Map<number, number[]>()
  for (const t1 of remainingTeams) {
    const list: number[] = []
    for (const t2 of remainingTeams) {
      if (t1 === t2) continue
      const key = `${Math.min(t1, t2)}-${Math.max(t1, t2)}`
      if ((faceoffCount.get(key) ?? 0) < maxFaceoffs) {
        list.push(t2)
      }
    }
    if (list.length === 0) return null
    candidates.set(t1, list)
  }

  let firstTeam = remainingTeams[0]
  let minCount = Infinity
  for (const [teamId, list] of candidates.entries()) {
    if (list.length < minCount) {
      minCount = list.length
      firstTeam = teamId
    }
  }

  const opponentOptions = candidates.get(firstTeam) ?? []
  for (const opponent of opponentOptions) {
    const rest = remainingTeams.filter((id) => id !== firstTeam && id !== opponent)
    const sub = solveEvenPairingsList(rest, faceoffCount, maxFaceoffs)
    if (sub !== null) {
      return [[firstTeam, opponent], ...sub]
    }
  }

  return null
}

/**
 * Verifica si `oddTeamId` puede jugar Jornada Doble (2 rivales distintos sin repetir)
 * y los equipos restantes pueden emparejarse válidamente.
 */
export function canSolveOddPairings(
  allTeams: number[],
  oddTeamId: number,
  faceoffCount: Map<string, number>,
  maxFaceoffs: number
): boolean {
  const otherTeams = allTeams.filter((id) => id !== oddTeamId)

  const validOpponentsForOdd = otherTeams.filter((ot) => {
    const key = `${Math.min(oddTeamId, ot)}-${Math.max(oddTeamId, ot)}`
    return (faceoffCount.get(key) ?? 0) < maxFaceoffs
  })

  if (validOpponentsForOdd.length < 2) return false

  for (let i = 0; i < validOpponentsForOdd.length; i++) {
    for (let j = i + 1; j < validOpponentsForOdd.length; j++) {
      const r1 = validOpponentsForOdd[i]
      const r2 = validOpponentsForOdd[j]
      const remainingForEven = otherTeams.filter((id) => id !== r1 && id !== r2)
      if (solveEvenPairingsList(remainingForEven, faceoffCount, maxFaceoffs) !== null) {
        return true
      }
    }
  }

  return false
}

/**
 * Genera una lista de emparejamientos de previsualización usando la misma lógica
 * MRV del backend (sin persistir en base de datos).
 */
export function generateRoundPairingsPreview(
  teamIds: number[],
  oddTeamId: number | undefined,
  matches: TournamentMatch[],
  hasReturnLeg: boolean
): Array<[number, number]> | null {
  const faceoffCount = buildFaceoffCounts(matches)
  const maxFaceoffs = hasReturnLeg ? 2 : 1
  const isOdd = teamIds.length % 2 !== 0

  if (!isOdd) {
    return solveEvenPairingsList(teamIds, faceoffCount, maxFaceoffs)
  }

  if (!oddTeamId || !teamIds.includes(oddTeamId)) {
    return null
  }

  const otherTeams = teamIds.filter((id) => id !== oddTeamId)
  const validOpponentsForOdd = otherTeams.filter((ot) => {
    const key = `${Math.min(oddTeamId, ot)}-${Math.max(oddTeamId, ot)}`
    return (faceoffCount.get(key) ?? 0) < maxFaceoffs
  })

  if (validOpponentsForOdd.length < 2) return null

  for (let i = 0; i < validOpponentsForOdd.length; i++) {
    for (let j = i + 1; j < validOpponentsForOdd.length; j++) {
      const r1 = validOpponentsForOdd[i]
      const r2 = validOpponentsForOdd[j]
      const remainingForEven = otherTeams.filter((id) => id !== r1 && id !== r2)
      const evenSolution = solveEvenPairingsList(remainingForEven, faceoffCount, maxFaceoffs)
      if (evenSolution !== null) {
        return [[oddTeamId, r1], [oddTeamId, r2], ...evenSolution]
      }
    }
  }

  return null
}
