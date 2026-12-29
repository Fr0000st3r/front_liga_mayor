import React, { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  Users,
  Shuffle,
  AlertCircle,
  BrainCircuit,
  Zap,
  Repeat,
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react'
import { Button } from '../../../../shared/ui/Button'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import {
  FIXTURE_DRAW_ROUND_TOUR,
  FIXTURE_DRAW_PREVIEW_TOUR,
} from '../../../../shared/onboarding/fixtureTour'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { TournamentMatch, TournamentTeam } from '../../domain/entities/Tournament'
import {
  buildFaceoffCounts,
  canSolveOddPairings,
  generateRoundPairingsPreview,
} from '../../domain/utils/drawRoundSolver'

interface DrawRoundModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentName: string
  nextRoundNumber: number
  enrolledTeams: TournamentTeam[]
  matches?: TournamentMatch[]
  hasReturnLeg?: boolean
  isDrawing: boolean
  error?: string | null
  onClearError?: () => void
  onDrawRound: (teamIds: number[], oddTeamId?: number) => Promise<boolean>
  onCreateFriendlyMatch?: (teamLocalId: number, teamVisitorId: number, round: number) => Promise<boolean>
}

export const DrawRoundModal: React.FC<DrawRoundModalProps> = ({
  isOpen,
  onClose,
  tournamentName,
  nextRoundNumber,
  enrolledTeams,
  matches = [],
  hasReturnLeg = false,
  isDrawing,
  error,
  onClearError,
  onDrawRound,
  onCreateFriendlyMatch,
}) => {
  const [step, setStep] = useState<'select' | 'preview'>('select')
  const [previewPairings, setPreviewPairings] = useState<Array<[number, number]>>([])
  const [pendingFriendlies, setPendingFriendlies] = useState<
    Array<{ localId: number; visitorId: number; round: number }>
  >([])
  const [selectedTeamIds, setSelectedTeamIds] = useState<number[]>([])
  const [oddTeamId, setOddTeamId] = useState<number | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [showFriendlyForm, setShowFriendlyForm] = useState(false)
  const [friendlyLocalId, setFriendlyLocalId] = useState<number | ''>('')
  const [friendlyVisitorId, setFriendlyVisitorId] = useState<number | ''>('')
  const [friendlyRound, setFriendlyRound] = useState<number>(nextRoundNumber)

  const { isLoaded: isOnboardingLoaded, startTour } = useOnboarding()

  useEffect(() => {
    if (!isOpen || !isOnboardingLoaded) return
    const timer = window.setTimeout(() => {
      startTour(step === 'select' ? FIXTURE_DRAW_ROUND_TOUR : FIXTURE_DRAW_PREVIEW_TOUR)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [isOpen, step, isOnboardingLoaded, startTour])
  const [friendlySuccess, setFriendlySuccess] = useState<string | null>(null)

  // Pre-seleccionar todos los equipos inscritos al abrir el modal
  useEffect(() => {
    if (isOpen && enrolledTeams.length > 0) {
      const allIds = enrolledTeams.map((t) => t.id)
      setStep('select')
      setPreviewPairings([])
      setPendingFriendlies([])
      setSelectedTeamIds(allIds)
      setOddTeamId(allIds[0] || null)
      setValidationError(null)
      setShowFriendlyForm(false)
      setFriendlyLocalId(allIds[0] ?? '')
      setFriendlyVisitorId(allIds[1] ?? '')
      setFriendlyRound(nextRoundNumber)
      setFriendlySuccess(null)
    }
  }, [isOpen, enrolledTeams, nextRoundNumber])

  const selectedCount = selectedTeamIds.length
  const minTeamsRequired = nextRoundNumber === 1 ? 8 : 2
  const isOdd = selectedCount % 2 !== 0

  const faceoffCounts = useMemo(() => buildFaceoffCounts(matches), [matches])
  const maxFaceoffs = hasReturnLeg ? 2 : 1

  const teamsById = useMemo(() => {
    const map = new Map<number, TournamentTeam>()
    for (const t of enrolledTeams) {
      map.set(t.id, t)
    }
    return map
  }, [enrolledTeams])

  const pendingOfficialMatches = useMemo(
    () =>
      matches
        .filter((m) => !m.isFriendly && m.status !== 'finished')
        .sort((a, b) => a.round - b.round),
    [matches]
  )

  const pendingStatusByTeam = useMemo(() => {
    const activeCount = enrolledTeams.filter((t) => t.pivot?.isActive !== false).length
    const requiredPerTeam = activeCount >= 2 ? (activeCount - 1) * maxFaceoffs : 0
    const played = new Map<number, number>()
    let maxOfficialRound = 0
    for (const m of matches) {
      if (m.isFriendly) continue
      const isRegular =
        !m.stage || m.stage.name?.toLowerCase().includes('regular') || m.stageId === 9
      if (!isRegular) continue
      played.set(m.teamLocalId, (played.get(m.teamLocalId) ?? 0) + 1)
      played.set(m.teamVisitorId, (played.get(m.teamVisitorId) ?? 0) + 1)
      if (m.round > maxOfficialRound) {
        maxOfficialRound = m.round
      }
    }
    const status = new Map<number, { remaining: number; extraPending: number; isCompleted: boolean }>()
    for (const team of enrolledTeams) {
      const teamPlayed = played.get(team.id) ?? 0
      const remaining = Math.max(0, requiredPerTeam - teamPlayed)
      status.set(team.id, {
        remaining,
        // Solo cuenta pendientes cuando el equipo lleva menos PJ que las jornadas ya jugadas
        extraPending: Math.max(0, maxOfficialRound - teamPlayed),
        isCompleted: requiredPerTeam > 0 && remaining === 0,
      })
    }
    return status
  }, [enrolledTeams, matches, maxFaceoffs])

  const validOddTeams = useMemo(() => {
    if (!isOdd || selectedCount < 3) return []
    return enrolledTeams.filter(
      (t) =>
        selectedTeamIds.includes(t.id) &&
        canSolveOddPairings(selectedTeamIds, t.id, faceoffCounts, maxFaceoffs)
    )
  }, [isOdd, selectedCount, enrolledTeams, selectedTeamIds, faceoffCounts, maxFaceoffs])

  // Mantener oddTeamId apuntando a un equipo válido cuando el conteo es impar
  useEffect(() => {
    if (!isOdd || selectedCount < 3) return
    if (validOddTeams.length === 0) {
      setOddTeamId(null)
    } else if (!oddTeamId || !validOddTeams.some((t) => t.id === oddTeamId)) {
      setOddTeamId(validOddTeams[0].id)
    }
  }, [isOdd, selectedCount, validOddTeams, oddTeamId])

  const unavailableForFriendlyIds = useMemo(() => {
    const blocked = new Set<number>()
    // Máximo 2 partidos por equipo por jornada (oficiales + amistosos combinados)
    const counts = new Map<number, number>()
    const addCount = (teamId: number) => {
      counts.set(teamId, (counts.get(teamId) ?? 0) + 1)
    }

    // 1. Partidos ya guardados en la jornada seleccionada (oficiales y amistosos)
    for (const m of matches) {
      if (m.round !== friendlyRound) continue
      addCount(m.teamLocalId)
      addCount(m.teamVisitorId)
    }

    // 2. Partidos oficiales en la previsualización de la jornada actual
    if (friendlyRound === nextRoundNumber) {
      for (const [a, b] of previewPairings) {
        addCount(a)
        addCount(b)
      }
    }

    // 3. Amistosos pendientes de confirmar en la misma jornada
    for (const f of pendingFriendlies) {
      if (f.round !== friendlyRound) continue
      addCount(f.localId)
      addCount(f.visitorId)
    }

    for (const [teamId, count] of counts.entries()) {
      if (count >= 2) blocked.add(teamId)
    }
    return blocked
  }, [matches, friendlyRound, nextRoundNumber, previewPairings, pendingFriendlies])

  const availableFriendlyTeams = useMemo(
    () => enrolledTeams.filter((t) => !unavailableForFriendlyIds.has(t.id)),
    [enrolledTeams, unavailableForFriendlyIds]
  )

  useEffect(() => {
    if (!showFriendlyForm) return
    const ids = availableFriendlyTeams.map((t) => t.id)
    if (ids.length === 0) {
      setFriendlyLocalId('')
      setFriendlyVisitorId('')
      return
    }
    if (!friendlyLocalId || !ids.includes(Number(friendlyLocalId))) {
      setFriendlyLocalId(ids[0])
    }
    if (
      !friendlyVisitorId ||
      !ids.includes(Number(friendlyVisitorId)) ||
      Number(friendlyVisitorId) === Number(friendlyLocalId)
    ) {
      setFriendlyVisitorId(ids.find((id) => id !== Number(friendlyLocalId || ids[0])) ?? '')
    }
  }, [showFriendlyForm, availableFriendlyTeams, friendlyLocalId, friendlyVisitorId])

  const pendingFriendlyCount = useMemo(
    () => matches.filter((m) => m.isFriendly && m.status !== 'finished').length,
    [matches]
  )

  const sortedEnrolledTeams = useMemo(() => {
    const getPriority = (teamId: number): number => {
      const s = pendingStatusByTeam.get(teamId)
      if (!s) return 2
      if (s.extraPending >= 1) return 0
      if (s.isCompleted) return 1
      return 2
    }

    return [...enrolledTeams].sort((a, b) => {
      const pA = getPriority(a.id)
      const pB = getPriority(b.id)
      if (pA !== pB) return pA - pB
      if (pA === 0) {
        const diff =
          (pendingStatusByTeam.get(b.id)?.extraPending ?? 0) -
          (pendingStatusByTeam.get(a.id)?.extraPending ?? 0)
        if (diff !== 0) return diff
      }
      return a.name.localeCompare(b.name)
    })
  }, [enrolledTeams, pendingStatusByTeam])

  // Bloquear scroll del body mientras el modal está abierto
  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleToggleTeam = (id: number) => {
    setValidationError(null)
    onClearError?.()
    setSelectedTeamIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      if (oddTeamId === id && prev.includes(id)) {
        const remaining = updated.filter((item) => item !== id)
        setOddTeamId(remaining[0] || null)
      }
      return updated
    })
  }

  const handleSelectAll = () => {
    setValidationError(null)
    onClearError?.()
    if (selectedTeamIds.length === enrolledTeams.length) {
      setSelectedTeamIds([])
      setOddTeamId(null)
    } else {
      const allIds = enrolledTeams.map((t) => t.id)
      setSelectedTeamIds(allIds)
      setOddTeamId(allIds[0] || null)
    }
  }

  const handleGoToPreview = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)
    onClearError?.()

    if (selectedTeamIds.length < minTeamsRequired) {
      setValidationError(
        nextRoundNumber === 1
          ? 'Debes seleccionar al menos 8 equipos para sortear y generar la Jornada 1.'
          : 'Debes seleccionar al menos 2 equipos para sortear y generar la jornada.'
      )
      return
    }

    if (isOdd && (!oddTeamId || !selectedTeamIds.includes(oddTeamId))) {
      setValidationError('Al tener una cantidad impar de equipos, debes seleccionar cuál jugará Jornada Doble.')
      return
    }

    const pairings = generateRoundPairingsPreview(
      selectedTeamIds,
      isOdd ? oddTeamId || undefined : undefined,
      matches,
      hasReturnLeg
    )

    if (!pairings || pairings.length === 0) {
      setValidationError(
        'No es posible generar una jornada sin repetir rivales con los equipos seleccionados. Ajusta la selección.'
      )
      return
    }

    setPreviewPairings(pairings)
    setStep('preview')
  }

  const handleConfirmSave = async () => {
    setValidationError(null)
    const success = await onDrawRound(selectedTeamIds, isOdd ? oddTeamId || undefined : undefined)
    if (!success) return

    if (onCreateFriendlyMatch && pendingFriendlies.length > 0) {
      for (const f of pendingFriendlies) {
        await onCreateFriendlyMatch(f.localId, f.visitorId, f.round)
      }
    }
    onClose()
  }

  const handleAddFriendlyToPreview = () => {
    setValidationError(null)
    setFriendlySuccess(null)
    onClearError?.()

    if (!friendlyLocalId || !friendlyVisitorId) {
      setValidationError('Debes seleccionar ambos equipos para el partido amistoso.')
      return
    }
    if (friendlyLocalId === friendlyVisitorId) {
      setValidationError('El equipo local y el visitante deben ser distintos.')
      return
    }
    if (friendlyRound < 1) {
      setValidationError('La jornada debe ser mayor o igual a 1.')
      return
    }

    setPendingFriendlies((prev) => [
      ...prev,
      {
        localId: Number(friendlyLocalId),
        visitorId: Number(friendlyVisitorId),
        round: friendlyRound,
      },
    ])
    setFriendlySuccess(`Amistoso agregado a la previsualización (Jornada ${friendlyRound}).`)
    setShowFriendlyForm(false)
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 lg:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl xl:max-w-6xl max-h-[92vh] overflow-y-auto bg-[#0F1722] border border-[#1E2E42] rounded-3xl shadow-2xl p-5 sm:p-7 space-y-5">
        {/* Top Gradient Glow Accent */}
        <div className="absolute top-0 left-10 right-10 h-[2px] bg-gradient-to-r from-transparent via-[#00E599] to-transparent opacity-90" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#1A283A]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] flex items-center justify-center shadow-lg shadow-[#00E599]/10 shrink-0">
              {step === 'select' ? <Shuffle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2 flex-wrap">
                <span>
                  {step === 'select'
                    ? `Sortear Jornada ${nextRoundNumber}`
                    : `Previsualización · Jornada ${nextRoundNumber}`}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#00E599]/20 text-[#00E599] text-[10px] font-mono font-bold">
                  {step === 'select' ? 'PASO 1 DE 2' : 'PASO 2 DE 2'}
                </span>
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">{tournamentName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                startTour(
                  step === 'select' ? FIXTURE_DRAW_ROUND_TOUR : FIXTURE_DRAW_PREVIEW_TOUR,
                  { force: true }
                )
              }
              title="Ver guía para sortear jornada"
              aria-label="Ver guía para sortear jornada"
              className="w-8 h-8 rounded-lg bg-[#14202E] hover:bg-[#1A2A3D] border border-[#223448] text-gray-400 hover:text-[#c7ff00] hover:border-[#c7ff00]/40 flex items-center justify-center transition"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isDrawing}
              className="w-8 h-8 rounded-lg bg-[#14202E] hover:bg-[#1A2A3D] border border-[#223448] text-gray-400 hover:text-white flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {(validationError || error) && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start justify-between gap-2.5 animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{validationError || error}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setValidationError(null)
                onClearError?.()
              }}
              className="p-0.5 text-rose-400 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Aviso de partidos oficiales pendientes de registrar */}
        {pendingOfficialMatches.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] space-y-2 animate-fadeIn">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span className="font-semibold">
                Tienes {pendingOfficialMatches.length}{' '}
                {pendingOfficialMatches.length === 1
                  ? 'partido pendiente'
                  : 'partidos pendientes'}{' '}
                de registrar:
              </span>
            </div>
            <ul className="space-y-1 pl-6 max-h-32 overflow-y-auto scrollbar-thin">
              {pendingOfficialMatches.map((m) => {
                const localName =
                  m.localTeam?.name || teamsById.get(m.teamLocalId)?.name || `Equipo #${m.teamLocalId}`
                const visitorName =
                  m.visitorTeam?.name || teamsById.get(m.teamVisitorId)?.name || `Equipo #${m.teamVisitorId}`
                return (
                  <li key={m.id} className="text-[11px] text-amber-100/90 list-disc">
                    <span className="font-semibold text-white">{localName}</span> vs{' '}
                    <span className="font-semibold text-white">{visitorName}</span> - Jornada{' '}
                    {m.round} - Pendiente de registrar
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* Aviso de amistosos pendientes sin marcador */}
        {pendingFriendlyCount > 0 && (
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Aviso: hay <strong>{pendingFriendlyCount}</strong>{' '}
              {pendingFriendlyCount === 1 ? 'partido amistoso' : 'partidos amistosos'} sin marcador
              capturado. No bloquean el avance ni suman puntaje en la tabla.
            </span>
          </div>
        )}

        {friendlySuccess && (
          <div className="p-3 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599] text-xs animate-fadeIn">
            {friendlySuccess}
          </div>
        )}

        {step === 'select' ? (
          /* PASO 1: SELECCIÓN DE EQUIPOS */
          <form onSubmit={handleGoToPreview} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Columna izquierda: Equipos participantes en grid */}
              <div data-tour="draw-round-teams" className="lg:col-span-7 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="font-bold text-gray-200 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                    <Users className="w-3.5 h-3.5 text-[#00E599]" />
                    <span>Equipos a Jugar ({selectedCount} de {enrolledTeams.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    disabled={isDrawing}
                    className="text-[#38BDF8] hover:underline text-[11px] font-semibold"
                  >
                    {selectedTeamIds.length === enrolledTeams.length ? 'Deseleccionar todos' : 'Seleccionar todos'}
                  </button>
                </div>

                <div className="max-h-[52vh] lg:max-h-[58vh] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-2 rounded-2xl bg-[#0B121C] border border-[#1E2E42]">
                  {sortedEnrolledTeams.map((team) => {
                    const isSelected = selectedTeamIds.includes(team.id)
                    const pendingStatus = pendingStatusByTeam.get(team.id)
                    const extraPending = pendingStatus?.extraPending ?? 0
                    const isCompleted = pendingStatus?.isCompleted ?? false
                    return (
                      <label
                        key={team.id}
                        className={`group flex items-center justify-between gap-2.5 p-3 rounded-2xl border transition-all cursor-pointer select-none ${isSelected
                          ? 'bg-[#152438] border-[#00E599]/40 text-white shadow-sm shadow-black/20 hover:border-[#00E599]/70'
                          : 'bg-[#0E1724]/60 border-[#1A283A]/70 text-gray-400 hover:bg-[#121E2C]'
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleTeam(team.id)}
                            disabled={isDrawing}
                            className="w-4 h-4 rounded text-[#00E599] bg-[#0A1017] border-[#22354A] focus:ring-0 focus:ring-offset-0 shrink-0"
                          />
                          <div className="shrink-0 transition-transform duration-200 group-hover:scale-105">
                            <TeamLogo
                              teamId={team.id}
                              logoUrl={team.logoUrl}
                              logoVariants={team.logoVariants}
                              name={team.name}
                              size="md"
                            />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="font-semibold text-xs sm:text-[13px] truncate">
                              {team.name}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {isCompleted && (
                                <span
                                  data-tour="draw-round-completed-badge"
                                  className="text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 bg-[#00E599]/15 text-[#00E599] border-[#00E599]/30"
                                >
                                  Completado
                                </span>
                              )}
                              {!isCompleted && extraPending >= 1 && (
                                <span
                                  data-tour="draw-round-pending-badge"
                                  className="text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 bg-yellow-500/15 text-yellow-300 border-yellow-500/30"
                                >
                                  {extraPending} {extraPending === 1 ? 'pendiente' : 'pendientes'}
                                </span>
                              )}
                              {!isSelected && (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/25 shrink-0">
                                  Descansa
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* Columna derecha: Reglas, jornada doble y resumen */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-2xl bg-[#121E2C] border border-[#21354A] text-xs space-y-2 text-gray-300">
                  <div className="flex items-center gap-2.5 text-white font-bold text-sm sm:text-base">
                    <BrainCircuit className="w-6 h-6 text-[#00E599] shrink-0" />
                    <span>Emparejamiento Inteligente</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    El sistema sorteará los partidos 1 a 1 de la fecha #{nextRoundNumber} evitando repetir rivales con los que ya se haya jugado y balanceando las localías. En el siguiente paso podrás revisar la previsualización y agregar partidos amistosos si lo necesitas.
                  </p>
                </div>

                {/* Configuración especial: Cantidad Impar / Jornada Doble */}
                {isOdd && selectedCount >= 3 && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5 animate-fadeIn">
                    <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                      <Repeat className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Número impar ({selectedCount}) · Jornada Doble Requerida</span>
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed">
                      Para que todos tengan partido en esta fecha, un equipo debe jugar <strong className="text-white">2 partidos</strong> contra rivales distintos. Selecciona qué equipo jugará doble:
                    </p>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">
                        Equipo que jugará 2 partidos:
                      </label>
                      {validOddTeams.length > 0 ? (
                        <select
                          value={oddTeamId || ''}
                          onChange={(e) => setOddTeamId(Number(e.target.value))}
                          disabled={isDrawing}
                          className="w-full bg-[#111A24] text-white border border-[#22354A] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#00E599]"
                        >
                          {validOddTeams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                          Ningún equipo seleccionado cumple con las condiciones para jugar Jornada Doble sin repetir rivales. Ajusta la selección de equipos.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Resumen previo */}
                <div className="p-4 rounded-2xl bg-[#0B121C] border border-[#1A283A] grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-gray-400">Juegan</div>
                    <div className="text-base font-bold text-white font-mono mt-0.5">{selectedCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-gray-400">Descansan</div>
                    <div className="text-base font-bold text-amber-300 font-mono mt-0.5">
                      {Math.max(0, enrolledTeams.length - selectedCount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-gray-400">Partidos</div>
                    <div className="text-base font-bold text-[#00E599] font-mono mt-0.5">
                      {isOdd ? Math.floor(selectedCount / 2) + 1 : selectedCount / 2}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Paso 1 */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1A283A]">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={onClose}
                disabled={isDrawing}
              >
                Cancelar
              </Button>
              <span data-tour="draw-round-submit" className="inline-flex">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={Shuffle}
                  iconPosition="left"
                  disabled={selectedCount < minTeamsRequired || (isOdd && validOddTeams.length === 0)}
                >
                  Confirmar y Generar Jornada {nextRoundNumber}
                </Button>
              </span>
            </div>
          </form>
        ) : (
          /* PASO 2: PREVISUALIZACIÓN Y CONFIRMACIÓN + PARTIDO AMISTOSO */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Enfrentamientos propuestos ({previewPairings.length + pendingFriendlies.length} partidos)
                </h3>
                <p className="text-[11px] text-gray-400">
                  Revisa los cruces antes de guardar la jornada. También puedes agregar partidos amistosos que no afecten la tabla.
                </p>
              </div>
              {onCreateFriendlyMatch && !showFriendlyForm && (
                <button
                  type="button"
                  data-tour="draw-round-friendly-btn"
                  onClick={() => {
                    setValidationError(null)
                    setFriendlySuccess(null)
                    onClearError?.()
                    setShowFriendlyForm(true)
                  }}
                  disabled={isDrawing || availableFriendlyTeams.length < 2}
                  className="px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                >
                  + Partido Amistoso
                </button>
              )}
            </div>

            {/* Formulario dedicado para agregar Partido Amistoso a la previsualización */}
            {showFriendlyForm && onCreateFriendlyMatch && (
              <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 space-y-3 animate-fadeIn">
                <div className="text-xs font-bold text-sky-300">Nuevo Partido Amistoso</div>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Solo queda registrado en el torneo como un partido disputado. No suma puntos ni métricas (PJ, PG, PE, PP, GF, GC, Dif).
                </p>
                {availableFriendlyTeams.length < 2 ? (
                  <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                    No hay suficientes equipos disponibles (se excluyen los que ya tienen jornada doble o amistoso en esta previsualización).
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-gray-300 uppercase tracking-wider">
                          Local
                        </label>
                        <select
                          value={friendlyLocalId}
                          onChange={(e) => setFriendlyLocalId(Number(e.target.value))}
                          disabled={isDrawing}
                          className="w-full bg-[#111A24] text-white border border-[#22354A] rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-sky-400"
                        >
                          {availableFriendlyTeams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-gray-300 uppercase tracking-wider">
                          Visitante
                        </label>
                        <select
                          value={friendlyVisitorId}
                          onChange={(e) => setFriendlyVisitorId(Number(e.target.value))}
                          disabled={isDrawing}
                          className="w-full bg-[#111A24] text-white border border-[#22354A] rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-sky-400"
                        >
                          {availableFriendlyTeams
                            .filter((t) => t.id !== Number(friendlyLocalId))
                            .map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setValidationError(null)
                          onClearError?.()
                          setShowFriendlyForm(false)
                        }}
                        disabled={isDrawing}
                      >
                        Cerrar amistoso
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={handleAddFriendlyToPreview}
                        disabled={isDrawing}
                      >
                        Agregar Partido Amistoso
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Grid de cruces previsualizados (oficiales + amistosos pendientes de confirmar) */}
            <div
              data-tour="draw-round-preview-matches"
              className="max-h-[48vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3 p-2 rounded-2xl bg-[#0B121C] border border-[#1E2E42]"
            >
              {previewPairings.map(([localId, visitorId], idx) => {
                const localTeam = teamsById.get(localId)
                const visitorTeam = teamsById.get(visitorId)
                return (
                  <div
                    key={`${localId}-${visitorId}-${idx}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#131F2E] border border-[#1E3147]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <TeamLogo
                        teamId={localId}
                        logoUrl={localTeam?.logoUrl}
                        logoVariants={localTeam?.logoVariants}
                        name={localTeam?.name || `Equipo #${localId}`}
                        size="md"
                      />
                      <span className="text-xs sm:text-[13px] font-semibold text-white truncate">
                        {localTeam?.name || `Equipo #${localId}`}
                      </span>
                    </div>

                    <span className="px-2 py-0.5 rounded-md bg-[#0B121C] border border-[#22354A] text-[10px] font-mono font-bold text-[#00E599] shrink-0">
                      VS
                    </span>

                    <div className="flex items-center justify-end gap-2.5 min-w-0 flex-1 text-right">
                      <span className="text-xs sm:text-[13px] font-semibold text-white truncate">
                        {visitorTeam?.name || `Equipo #${visitorId}`}
                      </span>
                      <TeamLogo
                        teamId={visitorId}
                        logoUrl={visitorTeam?.logoUrl}
                        logoVariants={visitorTeam?.logoVariants}
                        name={visitorTeam?.name || `Equipo #${visitorId}`}
                        size="md"
                      />
                    </div>
                  </div>
                )
              })}

              {pendingFriendlies.map((f, idx) => {
                const localTeam = teamsById.get(f.localId)
                const visitorTeam = teamsById.get(f.visitorId)
                return (
                  <div
                    key={`friendly-${f.localId}-${f.visitorId}-${idx}`}
                    className="relative flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/40"
                  >
                    <span className="absolute -top-2 left-3 px-2 py-0.5 rounded-full bg-sky-500 border border-sky-500/40 text-sky-300 text-[9px] font-mono font-bold">
                      AMISTOSO
                    </span>
                    <div className="flex items-center gap-2.5 min-w-0 flex-1 pt-1">
                      <TeamLogo
                        teamId={f.localId}
                        logoUrl={localTeam?.logoUrl}
                        logoVariants={localTeam?.logoVariants}
                        name={localTeam?.name || `Equipo #${f.localId}`}
                        size="md"
                      />
                      <span className="text-xs sm:text-[13px] font-semibold text-white truncate">
                        {localTeam?.name || `Equipo #${f.localId}`}
                      </span>
                    </div>

                    <span className="px-2 py-0.5 rounded-md bg-[#0B121C] border border-sky-500/40 text-[10px] font-mono font-bold text-sky-300 shrink-0">
                      VS
                    </span>

                    <div className="flex items-center justify-end gap-2 min-w-0 flex-1 text-right pt-1">
                      <span className="text-xs sm:text-[13px] font-semibold text-white truncate">
                        {visitorTeam?.name || `Equipo #${f.visitorId}`}
                      </span>
                      <TeamLogo
                        teamId={f.visitorId}
                        logoUrl={visitorTeam?.logoUrl}
                        logoVariants={visitorTeam?.logoVariants}
                        name={visitorTeam?.name || `Equipo #${f.visitorId}`}
                        size="md"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPendingFriendlies((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1 rounded-lg text-sky-300/70 hover:text-white hover:bg-sky-500/20 shrink-0"
                        title="Quitar amistoso"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Footer Paso 2 */}
            <div className="flex items-center justify-between gap-2.5 pt-3 border-t border-[#1A283A] flex-wrap">
              <Button
                type="button"
                variant="secondary"
                size="md"
                icon={ArrowLeft}
                iconPosition="left"
                onClick={() => {
                  setStep('select')
                  setShowFriendlyForm(false)
                  setValidationError(null)
                }}
                disabled={isDrawing}
              >
                Volver a equipos
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                isLoading={isDrawing}
                icon={CheckCircle2}
                iconPosition="left"
                onClick={handleConfirmSave}
              >
                Guardar Jornada {nextRoundNumber}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
