import React, { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Trophy,
  GitBranch,
  TableProperties,
  CheckCircle2,
  Calendar,
  Layers,
  Users,
  AlertCircle,
  X,
  Repeat,
  Plus,
  Shield,
  UserPlus,
  Clock,
  Edit3,
  TrendingUp,
  Zap,
  Lock,
  Info,
  Shuffle,
  HelpCircle,
} from 'lucide-react'
import { Tournament, TournamentMatch } from '../../domain/entities/Tournament'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import { FIXTURE_MAIN_TOUR } from '../../../../shared/onboarding/fixtureTour'
import { evaluateRegularPhaseStatus } from '../../domain/utils/regularPhaseStatus'
import { Button } from '../../../../shared/ui/Button'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { useTournamentDetail } from '../../application/hooks/useTournamentDetail'
import { useTeams } from '../../../teams/application/hooks/useTeams'
import { RecordScoreModal } from './RecordScoreModal'
import { StandingsTable } from './StandingsTable'
import { DrawRoundModal } from './DrawRoundModal'

export interface TournamentDetailViewProps {
  tournament: Tournament
  onBack: () => void
  defaultTab?: 'details' | 'standings' | 'fixture'
  standaloneFixture?: boolean
  standaloneStandings?: boolean
  onNavigateToFixture?: () => void
}

export const TournamentDetailView: React.FC<TournamentDetailViewProps> = ({
  tournament: initialTournament,
  onBack,
  defaultTab = 'details',
  standaloneFixture = false,
  standaloneStandings = false,
  onNavigateToFixture,
}) => {
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<number | 'all'>('all')

  useEffect(() => {
    setSelectedTeamFilter('all')
  }, [initialTournament.id])

  const {
    tournament: detailedTournament,
    matches,
    standings,
    roundsSummary,
    isLoading,
    isLoadingMatches,
    isLoadingStandings,
    isAddingTeams,
    isDrawingRound,
    isGeneratingPlayoffs,
    isRecordingScore,
    error,
    fetchStandings,
    addTeams,
    drawRound,
    createFriendlyMatch,
    generatePlayoffs,
    recordScore,
    clearError,
  } = useTournamentDetail(
    initialTournament.id,
    selectedTeamFilter === 'all' ? undefined : selectedTeamFilter
  )

  const t = detailedTournament || initialTournament
  const leagueId = t.leagueId || initialTournament.leagueId
  const { teams: leagueTeams, isLoading: isLoadingLeagueTeams } = useTeams(leagueId)

  const isKnockout = t.tournamentTypeId === 1 || t.type === 'knockout'
  const typeName = t.tournamentType?.name || (isKnockout ? 'Torneo Relámpago' : 'Todos contra Todos')

  const isStandaloneSection = standaloneFixture || standaloneStandings
  const { isLoaded: isOnboardingLoaded, startTour } = useOnboarding()

  const [activeTab, setActiveTab] = useState<'details' | 'standings' | 'fixture'>(
    standaloneFixture ? 'fixture' : standaloneStandings ? 'standings' : defaultTab
  )

  useEffect(() => {
    if (activeTab !== 'fixture' || !isOnboardingLoaded || isLoadingMatches) return
    const timer = window.setTimeout(() => {
      startTour(FIXTURE_MAIN_TOUR)
    }, 450)
    return () => window.clearTimeout(timer)
  }, [activeTab, isOnboardingLoaded, isLoadingMatches, startTour])

  useEffect(() => {
    if (standaloneFixture) {
      setActiveTab('fixture')
      return
    }
    if (standaloneStandings) {
      setActiveTab('standings')
      return
    }
    if (defaultTab) {
      setActiveTab(defaultTab)
    }
  }, [defaultTab, standaloneFixture, standaloneStandings])

  const [selectedRoundFilter, setSelectedRoundFilter] = useState<number | 'all' | null>(null)

  useEffect(() => {
    setSelectedRoundFilter(null)
  }, [t.id])

  const [showEnrollPanel, setShowEnrollPanel] = useState(false)
  const [showDrawRoundModal, setShowDrawRoundModal] = useState(false)
  const [selectedTeamIds, setSelectedTeamIds] = useState<number[]>([])
  const [pastRoundsStrategy, setPastRoundsStrategy] = useState<'pending_matches' | 'loss_points'>('pending_matches')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [enrollValidation, setEnrollValidation] = useState<string | null>(null)

  // Estado para modal de marcador
  const [selectedMatchForScore, setSelectedMatchForScore] = useState<TournamentMatch | null>(null)
  const [showRecordScoreModal, setShowRecordScoreModal] = useState(false)

  // Equipos del torneo y equipos disponibles en la liga
  const enrolledIds = new Set((t.teams || []).map((team) => team.id))
  const availableTeams = leagueTeams.filter((team) => !enrolledIds.has(team.id))
  const isTournamentInProgress = t.status === 'in_progress' || matches.length > 0

  // Clasificación de partidos y evaluación dinámica de Fase Regular vs Liguilla
  const {
    hasPlayoffsGenerated,
    expectedRounds,
    isRegularFinished,
  } = evaluateRegularPhaseStatus(t, matches, roundsSummary)

  // Jornadas únicas disponibles
  const totalRounds = matches.length > 0 ? Math.max(...matches.map((m) => m.round)) : 0
  const roundNumbers = Array.from({ length: totalRounds }, (_, i) => i + 1)

  // Regla de negocio para inscripción de equipos en torneo en curso:
  // - Hasta 2 jornadas antes de la mitad (≤ maxAllowedRoundForDouble): se permite pending_matches o loss_points.
  // - Desde 1 jornada antes de la mitad (> maxAllowedRoundForDouble): solo se permite loss_points.
  const finishedMatches = matches.filter((m) => m.status === 'finished')
  const lastFinishedRound =
    finishedMatches.length > 0 ? Math.max(...finishedMatches.map((m) => m.round)) : 0
  const halfRound = totalRounds > 0 ? Math.ceil(totalRounds / 2) : 0
  const maxAllowedRoundForDouble = Math.max(0, halfRound - 2)
  const isPendingMatchesAllowed = totalRounds === 0 || lastFinishedRound <= maxAllowedRoundForDouble

  // Auto-ajustar a 'loss_points' si 'pending_matches' no está permitido
  useEffect(() => {
    if (!isPendingMatchesAllowed && pastRoundsStrategy === 'pending_matches') {
      setPastRoundsStrategy('loss_points')
    }
  }, [isPendingMatchesAllowed, pastRoundsStrategy])

  const effectiveRoundFilter: number | 'all' =
    selectedRoundFilter !== null ? selectedRoundFilter : totalRounds > 0 ? totalRounds : 'all'

  const filteredMatches =
    effectiveRoundFilter === 'all'
      ? matches
      : matches.filter((m) => m.round === effectiveRoundFilter)

  // Agrupación por jornada para renderizado
  const matchesByRound = filteredMatches.reduce<Record<number, typeof matches>>((acc, match) => {
    if (!acc[match.round]) {
      acc[match.round] = []
    }
    acc[match.round].push(match)
    return acc
  }, {})

  const handleToggleTeam = (id: number) => {
    setEnrollValidation(null)
    setSelectedTeamIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedTeamIds.length === availableTeams.length) {
      setSelectedTeamIds([])
    } else {
      setSelectedTeamIds(availableTeams.map((team) => team.id))
    }
  }

  const handleEnrollTeams = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setEnrollValidation(null)
    setSuccessMsg(null)

    if (selectedTeamIds.length === 0) {
      setEnrollValidation('Selecciona al menos un equipo para inscribir en el torneo.')
      return
    }

    if (
      isTournamentInProgress &&
      !isPendingMatchesAllowed &&
      pastRoundsStrategy === 'pending_matches'
    ) {
      setEnrollValidation(
        `La opción de partidos pendientes solo está permitida hasta 2 jornadas antes de la mitad (hasta la Jornada ${maxAllowedRoundForDouble}). El torneo ya se encuentra en la Jornada ${lastFinishedRound}. Por favor selecciona "Puntos Perdidos".`
      )
      return
    }

    const updated = await addTeams(
      selectedTeamIds,
      isTournamentInProgress ? pastRoundsStrategy : undefined
    )
    if (updated) {
      const count = selectedTeamIds.length
      setSelectedTeamIds([])
      setShowEnrollPanel(false)
      setSuccessMsg(`¡${count} equipo(s) agregado(s) al torneo con éxito!`)
      setTimeout(() => setSuccessMsg(null), 4000)
    }
  }

  const handleGeneratePlayoffs = async () => {
    clearError()
    setSuccessMsg(null)


    const result = await generatePlayoffs()
    if (result) {
      if (defaultTab === 'fixture') {
        setActiveTab('fixture')
      }
      setSuccessMsg(
        `¡Fase de Liguilla generada con éxito! Se programaron ${result.totalMatches} partidos para ${result.stage.name}.`
      )
      setTimeout(() => setSuccessMsg(null), 6000)
    }
  }

  const nextRoundNumber = (roundsSummary?.totalRoundsGenerated || totalRounds || 0) + 1

  const handleDrawRound = async (teamIds: number[], oddTeamId?: number): Promise<boolean> => {
    clearError()
    setSuccessMsg(null)

    const result = await drawRound(teamIds, oddTeamId)
    if (result) {
      if (defaultTab === 'fixture') {
        setActiveTab('fixture')
      }
      setSelectedRoundFilter(result.round)
      setSuccessMsg(
        `¡Jornada ${result.round} generada y sorteada con éxito! Se programaron ${result.totalMatches} partidos.${result.hasDoubleMatch ? ' Incluye 1 equipo con jornada doble.' : ''
        }`
      )
      setTimeout(() => setSuccessMsg(null), 6000)
      return true
    }
    return false
  }


  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header con botón de regreso */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#1A283A]">
        <div className="flex items-center gap-3">
          {!isStandaloneSection && (
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-xl bg-[#121E2C] hover:bg-[#1A2A3D] border border-[#21354A] text-gray-300 hover:text-white flex items-center justify-center transition-colors group"
              title="Volver a la lista de torneos"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            </button>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">
                {t.name}
              </h2>
            </div>
            <p className="text-[11px] text-gray-400">
              {t.league?.name || 'Torneo de Liga'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(activeTab === 'fixture' || activeTab === 'standings') && (
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'fixture') {
                  startTour(FIXTURE_MAIN_TOUR, { force: true })
                } else {
                  window.dispatchEvent(new CustomEvent('lm-replay-standings-tour'))
                }
              }}
              title={activeTab === 'fixture' ? 'Ver guía de Rol de Juegos' : 'Ver guía de Tabla General'}
              aria-label={activeTab === 'fixture' ? 'Ver guía de Rol de Juegos' : 'Ver guía de Tabla General'}
              className="p-1.5 rounded-xl bg-[#0F1722] border border-[#21354A] text-gray-400 hover:text-[#c7ff00] hover:border-[#c7ff00]/40 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs Selector: oculto en modo standalone (Rol de Juegos o Tabla General independiente) */}
      {!isStandaloneSection && (
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#09111C] border border-[#1E2E42]">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'details'
              ? 'bg-[#152438] text-white shadow-sm border border-[#263D56]'
              : 'text-gray-400 hover:text-gray-200'
              }`}
          >
            <Shield className="w-3.5 h-3.5 text-[#00E599]" />
            <span>Equipos & Reglas</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[#00E599]/20 text-[10px] text-[#00E599]">
              {t.teams?.length || 0}
            </span>
          </button>

          {!isKnockout && (
            <button
              type="button"
              onClick={() => setActiveTab('standings')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'standings'
                ? 'bg-[#152438] text-white shadow-sm border border-[#263D56]'
                : 'text-gray-400 hover:text-gray-200'
                }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#00E599]" />
              <span>Tabla General</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#00E599]/20 text-[10px] text-[#00E599]">
                {standings?.standings?.length || t.teams?.length || 0}
              </span>
            </button>
          )}

          {defaultTab === 'fixture' && (
            <button
              type="button"
              onClick={() => setActiveTab('fixture')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'fixture'
                ? 'bg-[#152438] text-white shadow-sm border border-[#263D56]'
                : 'text-gray-400 hover:text-gray-200'
                }`}
            >
              <Calendar className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Rol de Juegos & Liguilla</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#38BDF8]/20 text-[10px] text-[#38BDF8]">
                {matches.length}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Success Alert */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599] text-xs flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error alert */}
      {error && !showDrawRoundModal && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-2.5 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={clearError} className="p-1 text-rose-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TAB 1: DETALLES & EQUIPOS */}
      {activeTab === 'details' && (
        <>
          {isLoading ? (
            <div className="space-y-4 py-2">
              <div className="h-5 w-48 skeleton-shimmer rounded-md" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="h-24 skeleton-shimmer rounded-2xl" />
                <div className="h-24 skeleton-shimmer rounded-2xl" />
                <div className="h-24 skeleton-shimmer rounded-2xl" />
              </div>
              <div className="h-32 skeleton-shimmer rounded-2xl" />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Rules / Config Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-2xl bg-[#121E2C] border border-[#1E2E42] space-y-1">
                  <div className="text-gray-400 flex items-center gap-1.5 text-[10px]">
                    {isKnockout ? <GitBranch className="w-3.5 h-3.5 text-[#00E599]" /> : <TableProperties className="w-3.5 h-3.5 text-[#00E599]" />}
                    <span>Formato</span>
                  </div>
                  <p className="text-xs font-bold text-white">
                    {typeName}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#121E2C] border border-[#1E2E42] space-y-1">
                  <div className="text-gray-400 flex items-center gap-1.5 text-[10px]">
                    <Repeat className="w-3.5 h-3.5 text-[#00E599]" />
                    <span>Modalidad</span>
                  </div>
                  <p className="text-xs font-bold text-white">
                    {t.hasReturnLeg ? 'Ida y Vuelta' : 'Partido Único'}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#121E2C] border border-[#1E2E42] space-y-1">
                  <div className="text-gray-400 flex items-center gap-1.5 text-[10px]">
                    <Layers className="w-3.5 h-3.5 text-[#00E599]" />
                    <span>Liguilla</span>
                  </div>
                  <p className="text-xs font-bold text-white">
                    {!isKnockout && t.hasPlayoffs
                      ? `${t.playoffTeamsCount || 8} Equipos (${t.playoffHasReturnLeg ? 'Ida/Vta' : 'Único'})`
                      : 'No aplica'}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#121E2C] border border-[#1E2E42] space-y-1">
                  <div className="text-gray-400 flex items-center gap-1.5 text-[10px]">
                    <Calendar className="w-3.5 h-3.5 text-[#00E599]" />
                    <span>Puntos (V/E/D/Pen)</span>
                  </div>
                  <p className="text-xs font-bold text-white">
                    {!isKnockout
                      ? `${t.pointsPerWin ?? 3} / ${t.pointsPerDraw ?? 1} / ${t.pointsPerLoss ?? 0} / ${t.pointsPerPenaltyWin ?? 0}`
                      : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Banner CTA para Sortear Jornadas si hay equipos suficientes */}
              {!isKnockout && (t.teams?.length || 0) >= 2 && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#00E599]/15 via-[#122438] to-[#38BDF8]/15 border border-[#00E599]/30 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#00E599]/20 text-[#00E599] flex items-center justify-center shrink-0 shadow-md shadow-[#00E599]/10">
                      <Shuffle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-white">
                          {matches.length === 0
                            ? `¡${t.teams?.length} equipos listos para iniciar!`
                            : `Jornada ${roundsSummary?.activeRound || totalRounds} en juego`}
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00E599]/20 text-[#00E599] font-bold">
                          {matches.length === 0
                            ? expectedRounds > 0
                              ? `FASE REGULAR · ${expectedRounds} JORNADAS`
                              : 'FASE REGULAR'
                            : expectedRounds > 0
                              ? `${totalRounds} DE ${expectedRounds} JORNADAS`
                              : `${totalRounds} JORNADAS CREADAS`}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 mt-0.5">
                        {matches.length === 0
                          ? 'Sortea y genera la Jornada 1 con los clubes participantes.'
                          : `Ya puedes sortear y generar la siguiente Jornada (${nextRoundNumber}).`}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setShowDrawRoundModal(true)}
                    isLoading={isDrawingRound}
                    icon={Shuffle}
                    iconPosition="left"
                    className="w-full sm:w-auto text-xs whitespace-nowrap shadow-md shadow-[#00E599]/20 font-bold"
                  >
                    {matches.length === 0 ? '⚡ Sortear Jornada 1' : `+ Sortear Jornada ${nextRoundNumber}`}
                  </Button>
                </div>
              )}


              {/* Equipos Participantes */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#00E599]" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Equipos Participantes
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#162536] border border-[#22384F] text-[10px] font-semibold text-gray-300">
                      {t.teams?.length || 0}
                    </span>
                  </div>

                  {!showEnrollPanel && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setShowEnrollPanel(true)
                        setEnrollValidation(null)
                      }}
                      icon={Plus}
                      iconPosition="left"
                      className="text-xs"
                    >
                      Inscribir Equipos
                    </Button>
                  )}
                </div>

                {/* Panel para Enrolar / Inscribir Equipos de la Liga */}
                {showEnrollPanel && (
                  <form
                    onSubmit={handleEnrollTeams}
                    className="p-4 sm:p-5 rounded-2xl bg-[#121E2C] border border-[#233A52] space-y-3.5 animate-fadeIn"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[#1C2C3F]">
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <UserPlus className="w-4 h-4 text-[#00E599]" />
                        <span>Inscribir Clubes de la Liga al Torneo</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowEnrollPanel(false)
                          setSelectedTeamIds([])
                          setEnrollValidation(null)
                        }}
                        disabled={isAddingTeams}
                        className="text-gray-400 hover:text-white p-1 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {isLoadingLeagueTeams ? (
                      <div className="space-y-2 py-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                          <div
                            key={i}
                            className="p-3 rounded-xl bg-[#0B121C]/60 border border-[#162333] flex items-center gap-3"
                          >
                            <div className="w-8 h-8 rounded-full skeleton-shimmer shrink-0" />
                            <div className="h-3.5 w-2/3 skeleton-shimmer rounded-md" />
                          </div>
                        ))}
                      </div>
                    ) : availableTeams.length === 0 ? (
                      <div className="p-4 rounded-xl bg-[#0B121C] border border-[#1E2E42] text-center space-y-2">
                        <Shield className="w-5 h-5 text-gray-400 mx-auto" />
                        <p className="text-xs text-gray-300 font-medium">
                          Todos los equipos de la liga ya están inscritos en este torneo.
                        </p>
                        <p className="text-[11px] text-gray-500">
                          Si necesitas registrar nuevos clubes, puedes hacerlo desde el panel de Equipos.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400 text-[11px]">
                            Selecciona los clubes a inscribir:
                          </span>
                          <button
                            type="button"
                            onClick={handleSelectAll}
                            className="text-[11px] text-[#00E599] hover:underline font-semibold"
                          >
                            {selectedTeamIds.length === availableTeams.length
                              ? 'Deseleccionar todos'
                              : `Seleccionar todos (${availableTeams.length})`}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                          {availableTeams.map((team) => {
                            const isSelected = selectedTeamIds.includes(team.id)
                            return (
                              <div
                                key={team.id}
                                onClick={() => handleToggleTeam(team.id)}
                                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-all ${isSelected
                                  ? 'bg-[#00E599]/10 border-[#00E599] text-white shadow-sm'
                                  : 'bg-[#0A121D] border-[#1C2C3F] text-gray-300 hover:border-gray-500'
                                  }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <TeamLogo
                                    teamId={team.id}
                                    logoUrl={team.logoUrl}
                                    logoVariants={team.logoVariants}
                                    size="xs"
                                    name={team.name}
                                  />
                                  <span className="text-xs font-semibold">{team.name}</span>
                                </div>

                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleTeam(team.id)}
                                  className="w-4 h-4 rounded text-[#00E599] bg-[#121E2C] border-[#25394E] focus:ring-[#00E599] cursor-pointer"
                                />
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Selector de Estrategia para Jornadas Pasadas (cuando el torneo está en progreso o tiene partidos) */}
                    {isTournamentInProgress && availableTeams.length > 0 && (
                      <div className="p-3.5 sm:p-4 rounded-xl bg-[#09111C] border border-[#1E2E42] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Repeat className="w-4 h-4 text-[#00E599]" />
                            <h4 className="text-xs font-bold text-white">
                              Estrategia para Jornadas Pasadas
                            </h4>
                          </div>
                          {isPendingMatchesAllowed ? (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Jornadas Dobles Habilitadas (J{lastFinishedRound} ≤ J{maxAllowedRoundForDouble})
                            </span>
                          ) : (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Solo Puntos Perdidos (J{lastFinishedRound} &gt; J{maxAllowedRoundForDouble})
                            </span>
                          )}
                        </div>

                        {/* Banner contextual de la regla de negocio */}
                        <div className="p-2.5 rounded-xl bg-[#121E2C] border border-[#1C2C3F] text-[11px] text-gray-300 flex items-start gap-2">
                          <Info className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <p>
                              Avance del torneo: <strong className="text-white">Jornada {lastFinishedRound}</strong> de <strong className="text-white">{totalRounds}</strong> (Mitad: J{halfRound} | Límite jornadas dobles: J{maxAllowedRoundForDouble}).
                            </p>
                            {!isPendingMatchesAllowed && (
                              <p className="text-amber-400 font-medium">
                                * Se ha superado el límite de 2 jornadas antes de la mitad. Para evitar sobrecarga de partidos, los nuevos equipos solo pueden integrarse con puntos perdidos.
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {/* Opción pending_matches */}
                          <button
                            type="button"
                            disabled={!isPendingMatchesAllowed}
                            onClick={() => {
                              if (isPendingMatchesAllowed) {
                                setPastRoundsStrategy('pending_matches')
                              }
                            }}
                            className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${!isPendingMatchesAllowed
                              ? 'opacity-50 cursor-not-allowed bg-[#0A121D] border-[#1C2C3F] select-none'
                              : pastRoundsStrategy === 'pending_matches'
                                ? 'bg-[#00E599]/10 border-[#00E599] text-white shadow-md shadow-[#00E599]/10'
                                : 'bg-[#0F1722] border-[#1C2C3F] text-gray-400 hover:border-gray-600 hover:text-gray-200'
                              }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${!isPendingMatchesAllowed
                                ? 'bg-[#152333] text-gray-500'
                                : pastRoundsStrategy === 'pending_matches'
                                  ? 'bg-[#00E599] text-black font-bold'
                                  : 'bg-[#152333] text-gray-400'
                                }`}
                            >
                              {!isPendingMatchesAllowed ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : (
                                <Clock className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <div className="space-y-1">
                              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                <span>Partidos Pendientes</span>
                                {!isPendingMatchesAllowed && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-normal">
                                    No disponible
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-gray-300 leading-relaxed">
                                {!isPendingMatchesAllowed
                                  ? `Inhabilitado: Solo disponible hasta la Jornada ${maxAllowedRoundForDouble}.`
                                  : 'Genera los partidos atrasados contra los rivales de las jornadas no jugadas (listos para programarse como jornadas dobles).'}
                              </p>
                            </div>
                          </button>

                          {/* Opción loss_points */}
                          <button
                            type="button"
                            onClick={() => setPastRoundsStrategy('loss_points')}
                            className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${pastRoundsStrategy === 'loss_points'
                              ? 'bg-[#38BDF8]/10 border-[#38BDF8] text-white shadow-md shadow-[#38BDF8]/10'
                              : 'bg-[#0F1722] border-[#1C2C3F] text-gray-400 hover:border-gray-600 hover:text-gray-200'
                              }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${pastRoundsStrategy === 'loss_points'
                                ? 'bg-[#38BDF8] text-black font-bold'
                                : 'bg-[#152333] text-gray-400'
                                }`}
                            >
                              <Calendar className="w-3.5 h-3.5" />
                            </div>
                            <div className="space-y-1">
                              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                <span>Puntos Perdidos</span>
                                {!isPendingMatchesAllowed && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#38BDF8]/20 text-[#38BDF8] font-semibold">
                                    Única opción
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-gray-300 leading-relaxed">
                                No genera partidos atrasados, incorporando al equipo directamente a partir de la jornada actual.
                              </p>
                            </div>
                          </button>
                        </div>
                      </div>
                    )}

                    {enrollValidation && (
                      <p className="text-xs font-medium text-rose-400 animate-fadeIn">{enrollValidation}</p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1C2C3F]">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={isAddingTeams}
                        onClick={() => {
                          setShowEnrollPanel(false)
                          setSelectedTeamIds([])
                          setEnrollValidation(null)
                        }}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={isAddingTeams}
                        disabled={availableTeams.length === 0}
                        icon={UserPlus}
                        iconPosition="left"
                      >
                        Inscribir {selectedTeamIds.length > 0 ? `(${selectedTeamIds.length})` : ''}
                      </Button>
                    </div>
                  </form>
                )}

                {/* Listado de Equipos Inscritos */}
                {(!t.teams || t.teams.length === 0) ? (
                  <div className="p-6 rounded-2xl bg-[#0B121C]/60 border border-dashed border-[#1E2E42] text-center space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-[#14202E] text-gray-400 flex items-center justify-center mx-auto">
                      <Trophy className="w-4 h-4 text-[#00E599]" />
                    </div>
                    <h4 className="text-xs font-bold text-white">Sin equipos inscritos todavía</h4>
                    <p className="text-[11px] text-gray-400 max-w-xs mx-auto">
                      Haz clic en "+ Inscribir Equipos" para enrolar los clubes de la liga a este torneo.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {t.teams.map((team) => (
                      <div
                        key={team.id}
                        className="p-3 rounded-xl bg-[#121E2C] border border-[#1E2E42] flex items-center justify-between gap-2 hover:border-[#00E599]/30 transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <TeamLogo
                            teamId={team.id}
                            logoUrl={team.logoUrl}
                            logoVariants={team.logoVariants}
                            size="sm"
                            name={team.name}
                          />
                          <div>
                            <span className="text-xs font-bold text-white block">{team.name}</span>
                            <span className="text-[10px] text-gray-400">ID #{team.id}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#00E599] font-semibold bg-[#00E599]/10 px-2.5 py-0.5 rounded-full border border-[#00E599]/25 flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Inscrito
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* TAB 2: TABLA GENERAL DE POSICIONES */}
      {activeTab === 'standings' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Liguilla CTA Banner si todos los partidos regulares terminaron */}
          {t.hasPlayoffs && isRegularFinished && !hasPlayoffsGenerated && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#00E599]/20 via-[#132A3B] to-[#38BDF8]/20 border border-[#00E599]/40 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fadeIn shadow-lg shadow-[#00E599]/5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#00E599]/20 text-[#00E599] border border-[#00E599]/40 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">
                      ¡Fase Regular Concluida!
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-[#00E599] text-black font-extrabold text-[10px]">
                      LISTO PARA LIGUILLA
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Todos los partidos han sido disputados. Ya puedes generar los cruces de Liguilla para los mejores {t.playoffTeamsCount || 8} clasificados.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleGeneratePlayoffs}
                isLoading={isGeneratingPlayoffs}
                icon={Zap}
                iconPosition="left"
                className="w-full sm:w-auto text-xs whitespace-nowrap shadow-lg shadow-[#00E599]/20 font-bold"
              >
                🏆 Generar Fase de Liguilla
              </Button>
            </div>
          )}

          {/* Liguilla en curso info banner */}
          {t.hasPlayoffs && hasPlayoffsGenerated && (
            <div className="p-3.5 rounded-2xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-xs flex items-center justify-between gap-3 animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span className="text-gray-300">
                  <strong className="text-white">Fase de Liguilla en Curso:</strong> Los cruces de eliminación directa están programados en el Rol de Juegos.
                </span>
              </div>
              {(onNavigateToFixture || defaultTab === 'fixture') && (
                <button
                  type="button"
                  onClick={() => (onNavigateToFixture ? onNavigateToFixture() : setActiveTab('fixture'))}
                  className="text-xs font-bold text-[#38BDF8] hover:underline shrink-0"
                >
                  Ver Cruces →
                </button>
              )}
            </div>
          )}

          {/* Standings Table Component */}
          <StandingsTable
            standings={standings}
            isLoading={isLoadingStandings}
            onRefresh={fetchStandings}
            playoffTeamsCount={t.playoffTeamsCount || 8}
            hasPlayoffs={t.hasPlayoffs}
            matches={matches}
            pointsPerWin={t.pointsPerWin}
            pointsPerDraw={t.pointsPerDraw}
            pointsPerLoss={t.pointsPerLoss}
            pointsPerPenaltyWin={t.pointsPerPenaltyWin}
          />
        </div>
      )}

      {/* TAB 3: ROL DE JUEGOS & JORNADAS */}
      {activeTab === 'fixture' && (
        <div className="space-y-4">
          {/* Liguilla CTA Banner en Fixture si la fase regular está concluida */}
          {t.hasPlayoffs && isRegularFinished && !hasPlayoffsGenerated && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#00E599]/20 via-[#132A3B] to-[#38BDF8]/20 border border-[#00E599]/40 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00E599]/20 text-[#00E599] flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">
                    ¡Fase Regular completada!
                  </h4>
                  <p className="text-[11px] text-gray-300">
                    Genera la fase final de Liguilla con los mejores {t.playoffTeamsCount || 8} clasificados.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleGeneratePlayoffs}
                isLoading={isGeneratingPlayoffs}
                icon={Zap}
                iconPosition="left"
                className="w-full sm:w-auto text-xs whitespace-nowrap"
              >
                Generar Liguilla
              </Button>
            </div>
          )}

          {isLoadingMatches ? (
            <div className="space-y-3 py-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-[#0F1722] border border-[#1E2E42] flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-8 h-8 rounded-full skeleton-shimmer shrink-0" />
                    <div className="h-3.5 w-1/2 skeleton-shimmer rounded-md" />
                  </div>
                  <div className="h-6 w-14 skeleton-shimmer rounded-lg shrink-0" />
                  <div className="flex items-center justify-end gap-3 flex-1">
                    <div className="h-3.5 w-1/2 skeleton-shimmer rounded-md" />
                    <div className="w-8 h-8 rounded-full skeleton-shimmer shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          ) : matches.length === 0 ? (
            /* Empty State para Sortear Jornada 1 */
            <div className="p-8 rounded-3xl bg-[#0B121C]/80 border border-dashed border-[#1E2E42] text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] flex items-center justify-center mx-auto shadow-lg shadow-[#00E599]/10">
                <Shuffle className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-sm font-bold text-white">Aún no se han sorteado jornadas</h3>
                <p className="text-xs text-gray-400">
                  Las jornadas se van generando de forma dinámica fecha a fecha, emparejando a los equipos sin repetir rivales y balanceando localías.
                </p>
                {expectedRounds > 0 && (
                  <p className="text-[11px] font-mono text-[#00E599] pt-1">
                    Jornadas requeridas para Fase Regular: {expectedRounds} ({t.hasReturnLeg ? 'Ida y Vuelta' : 'Una vuelta'})
                  </p>
                )}
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setShowDrawRoundModal(true)}
                  isLoading={isDrawingRound}
                  disabled={(t.teams?.length || 0) < 2}
                  icon={Shuffle}
                  iconPosition="left"
                  className="bg-[#00E599] text-black font-bold hover:bg-[#00c985] shadow-lg shadow-[#00E599]/20"
                >
                  ⚡ Sortear Jornada 1
                </Button>
                {(t.teams?.length || 0) < 2 && (
                  <p className="text-[11px] text-amber-400/90 mt-2 font-medium">
                    * Inscribe al menos 2 equipos para poder sortear la primera fecha (actualmente: {t.teams?.length || 0}).
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* Vista de Partidos Generados */
            <div className="space-y-4">
              {/* Fixture Control Bar con Resumen de Jornadas y Botón de Sortear */}
              {(() => {
                const generatedRounds = roundsSummary?.totalRoundsGenerated || totalRounds
                const currentStageName = t.currentStage?.name || 'Fase Regular'
                return (
                  <div
                    data-tour="fixture-control-bar"
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#121E2C] border border-[#1E2E42]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-1 h-8 rounded-full bg-[#00E599] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 leading-none mb-1">
                          {currentStageName}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-white leading-none">
                            {expectedRounds > 0
                              ? `${generatedRounds} de ${expectedRounds} Jornadas`
                              : `${generatedRounds} Jornadas`}
                          </h4>
                          {roundsSummary && roundsSummary.activeRound > 0 && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#00E599]/15 text-[#00E599] font-bold border border-[#00E599]/25">
                              Jornada {roundsSummary.activeRound} Activa
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setShowDrawRoundModal(true)}
                      isLoading={isDrawingRound}
                      icon={Shuffle}
                      iconPosition="left"
                      className="text-xs font-bold shadow-md shadow-[#00E599]/20"
                    >
                      + Sortear Jornada {nextRoundNumber}
                    </Button>
                  </div>
                )
              })()}

              {/* Filtros: Jornadas (Pills) + Equipo */}
              <div data-tour="fixture-filters" className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 sm:pb-0 scrollbar-thin">
                  <button
                    type="button"
                    onClick={() => setSelectedRoundFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${effectiveRoundFilter === 'all'
                      ? 'bg-[#00E599] text-black font-bold shadow-md shadow-[#00E599]/20'
                      : 'bg-[#0A121D] text-gray-400 hover:text-white border border-[#1C2C3F]'
                      }`}
                  >
                    Todas ({matches.length})
                  </button>
                  {roundNumbers.map((r) => {
                    const pendingCount = matches.filter(
                      (m) => m.round === r && m.status !== 'finished'
                    ).length
                    const isActive = effectiveRoundFilter === r
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedRoundFilter(r)}
                        title={
                          pendingCount > 0
                            ? `${pendingCount} ${pendingCount === 1 ? 'partido pendiente' : 'partidos pendientes'}`
                            : `Jornada ${r} completada`
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${isActive
                          ? 'bg-[#00E599] text-black font-bold shadow-md shadow-[#00E599]/20'
                          : 'bg-[#0A121D] text-gray-400 hover:text-white border border-[#1C2C3F]'
                          }`}
                      >
                        <span>Jornada {r}</span>
                        {pendingCount > 0 && (
                          <span
                            className={`inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold leading-none ${isActive
                              ? 'bg-black/20 text-black'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              }`}
                          >
                            {pendingCount}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Filtro por Equipo */}
                {(t.teams?.length || 0) > 0 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="relative">
                      <select
                        value={selectedTeamFilter}
                        onChange={(e) => {
                          const val = e.target.value
                          setSelectedTeamFilter(val === 'all' ? 'all' : Number(val))
                        }}
                        aria-label="Filtrar partidos por equipo"
                        className="appearance-none pl-3 pr-8 py-1.5 rounded-xl bg-[#0A121D] border border-[#1C2C3F] hover:border-[#38BDF8]/50 focus:border-[#00E599] focus:outline-none text-xs font-semibold text-gray-200 cursor-pointer transition-colors"
                      >
                        <option value="all">Todos los equipos</option>
                        {[...(t.teams || [])]
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((team) => (
                            <option key={team.id} value={team.id}>
                              {team.name}
                            </option>
                          ))}
                      </select>
                      <Shield className="w-3.5 h-3.5 text-[#38BDF8] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                    </div>

                    {selectedTeamFilter !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setSelectedTeamFilter('all')}
                        title="Quitar filtro de equipo"
                        aria-label="Quitar filtro de equipo"
                        className="p-1.5 rounded-xl bg-[#0A121D] border border-[#1C2C3F] text-gray-400 hover:text-white hover:border-rose-500/40 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Lista de Partidos agrupados por Jornada */}
              <div data-tour="fixture-matches" className="space-y-4">
                {Object.keys(matchesByRound).length === 0 && (
                  <div className="p-8 rounded-2xl bg-[#0A121D]/80 border border-[#1C2C3F] text-center space-y-2">
                    <p className="text-xs font-semibold text-gray-300">
                      No hay partidos para mostrar con los filtros actuales.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      {effectiveRoundFilter !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setSelectedRoundFilter('all')}
                          className="px-3 py-1 rounded-lg bg-[#152438] text-[#00E599] text-[11px] font-semibold hover:bg-[#1C304A] transition-colors"
                        >
                          Ver todas las jornadas
                        </button>
                      )}
                      {selectedTeamFilter !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setSelectedTeamFilter('all')}
                          className="px-3 py-1 rounded-lg bg-[#152438] text-[#38BDF8] text-[11px] font-semibold hover:bg-[#1C304A] transition-colors"
                        >
                          Ver todos los equipos
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {Object.entries(matchesByRound).map(([roundStr, roundMatches]) => (
                  <div key={roundStr} className="space-y-2.5">
                    <div className="flex items-center gap-2 px-1">
                      <span className="w-2 h-2 rounded-full bg-[#00E599]" />
                      <h4 className="text-xs font-extrabold text-white tracking-wider uppercase">
                        Jornada {roundStr}
                      </h4>
                      <span className="text-[10px] text-gray-400">
                        ({roundMatches.length} {roundMatches.length === 1 ? 'partido' : 'partidos'})
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {roundMatches.map((match) => {
                        const localName = match.localTeam?.name || `Equipo #${match.teamLocalId}`
                        const visitorName = match.visitorTeam?.name || `Equipo #${match.teamVisitorId}`
                        const isFinished = match.status === 'finished'
                        const isLocalWinner = match.winnerTeamId === match.teamLocalId
                        const isVisitorWinner = match.winnerTeamId === match.teamVisitorId

                        return (
                          <div
                            key={match.id}
                            className={`group relative overflow-hidden p-4 rounded-2xl bg-gradient-to-b from-[#111C2B] via-[#0D1622] to-[#0A111B] border transition-all duration-200 space-y-3.5 shadow-lg ${isFinished
                              ? 'border-[#1E3A36] hover:border-[#00E599]/50 shadow-black/40'
                              : 'border-[#1E2E42] hover:border-[#38BDF8]/50 shadow-black/40'
                              }`}
                          >
                            {/* Línea superior de acento */}
                            <div
                              className={`absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent ${isFinished ? 'via-[#00E599]/70' : 'via-[#38BDF8]/60'
                                } to-transparent opacity-75 group-hover:opacity-100 transition-opacity`}
                            />

                            {/* Marcas de agua de ambos clubes en el fondo (protagonistas detrás del duelo) */}
                            <TeamLogo
                              teamId={match.teamLocalId}
                              name={localName}
                              logoUrl={match.localTeam?.logoUrl}
                              logoVariants={match.localTeam?.logoVariants}
                              variant="watermark"
                              size="2xl"
                              className={`absolute -left-4 top-1/2 -translate-y-1/2 w-36 h-36 sm:w-44 sm:h-44 group-hover:scale-105 transition-all duration-300 ${isFinished && (match.visitorScore ?? 0) > (match.localScore ?? 0)
                                ? 'grayscale opacity-[0.14] group-hover:opacity-[0.22]'
                                : 'opacity-[0.26] group-hover:opacity-[0.38]'
                                }`}
                            />
                            <TeamLogo
                              teamId={match.teamVisitorId}
                              name={visitorName}
                              logoUrl={match.visitorTeam?.logoUrl}
                              logoVariants={match.visitorTeam?.logoVariants}
                              variant="watermark"
                              size="2xl"
                              className={`absolute -right-4 top-1/2 -translate-y-1/2 w-36 h-36 sm:w-44 sm:h-44 group-hover:scale-105 transition-all duration-300 ${isFinished && (match.localScore ?? 0) > (match.visitorScore ?? 0)
                                ? 'grayscale opacity-[0.14] group-hover:opacity-[0.22]'
                                : 'opacity-[0.26] group-hover:opacity-[0.38]'
                                }`}
                            />

                            {/* Cabecera del partido */}
                            <div className="relative z-10 flex items-center justify-between text-[10px] text-gray-400 pb-2 border-b border-[#1A293B]/80">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-gray-400">Partido #{match.id}</span>
                                {match.stage && match.stage.name !== 'Fase Regular' && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[#38BDF8] text-[9px] font-bold">
                                    🏆 {match.stage.name}
                                  </span>
                                )}
                              </div>
                              {isFinished ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] font-bold">
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  Finalizado
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#172535] border border-[#23364C] text-gray-300 font-medium">
                                  <Clock className="w-2.5 h-2.5 text-[#38BDF8]" />
                                  Por disputar
                                </span>
                              )}
                            </div>

                            {/* Duelo de Equipos (Local vs Visitante) sin logos arriba, protagonismo tipográfico */}
                            <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-3 sm:py-4">
                              {/* Local */}
                              <div className="min-w-0 text-left space-y-1">
                                <span className="inline-block text-[9px] font-mono text-[#38BDF8] uppercase font-bold tracking-widest">
                                  Local
                                </span>
                                <h5
                                  className={`text-sm sm:text-base tracking-tight truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${isLocalWinner
                                    ? 'font-black text-white'
                                    : isFinished && isVisitorWinner
                                      ? 'font-semibold text-gray-400'
                                      : 'font-extrabold text-gray-100'
                                    }`}
                                  title={localName}
                                >
                                  {localName}
                                </h5>
                              </div>

                              {/* Marcador / VS Central */}
                              <div className="flex items-center justify-center shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedMatchForScore(match)
                                    setShowRecordScoreModal(true)
                                  }}
                                  className={`min-w-[68px] px-3.5 py-2 rounded-xl border text-center cursor-pointer transition-all hover:scale-105 ${isFinished
                                    ? 'bg-[#061A14]/95 border-[#00E599]/50 text-white shadow-lg shadow-[#00E599]/15'
                                    : 'bg-[#08101A]/95 border-[#22354A] text-gray-300 hover:text-white hover:border-[#38BDF8]/60 shadow-inner'
                                    }`}
                                  title="Click para registrar o editar marcador"
                                >
                                  {match.localScore !== null && match.visitorScore !== null ? (
                                    <span className="font-mono font-black text-base sm:text-lg tracking-widest text-[#00E599]">
                                      {match.localScore} - {match.visitorScore}
                                    </span>
                                  ) : (
                                    <span className="font-mono font-black text-xs tracking-widest text-[#c7ff00]">
                                      VS
                                    </span>
                                  )}
                                </button>
                              </div>

                              {/* Visitante */}
                              <div className="min-w-0 text-right space-y-1">
                                <span className="inline-block text-[9px] font-mono text-[#00E599] uppercase font-bold tracking-widest">
                                  Visitante
                                </span>
                                <h5
                                  className={`text-sm sm:text-base tracking-tight truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${isVisitorWinner
                                    ? 'font-black text-white'
                                    : isFinished && isLocalWinner
                                      ? 'font-semibold text-gray-400'
                                      : 'font-extrabold text-gray-100'
                                    }`}
                                  title={visitorName}
                                >
                                  {visitorName}
                                </h5>
                              </div>
                            </div>

                            {/* Botón de acción para registrar/editar marcador */}
                            <div className="relative z-10 pt-1 flex items-center justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedMatchForScore(match)
                                  setShowRecordScoreModal(true)
                                }}
                                className={`w-full py-1.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${isFinished
                                  ? 'bg-[#121E2C] hover:bg-[#1A2C40] text-gray-200 hover:text-white font-semibold border border-[#1E3045]'
                                  : 'bg-[#00E599] hover:bg-[#10f0a5] text-[#051911] font-bold border border-[#00E599] shadow-md shadow-[#00E599]/20'
                                  }`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{isFinished ? 'Modificar Marcador' : 'Registrar Marcador'}</span>
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal para registrar / editar marcador de partido */}
      <RecordScoreModal
        isOpen={showRecordScoreModal}
        match={selectedMatchForScore}
        onClose={() => {
          setShowRecordScoreModal(false)
          setSelectedMatchForScore(null)
        }}
        onSaveScore={async (matchId, localScore, visitorScore, penaltyWinnerTeamId) => {
          const ok = await recordScore(matchId, localScore, visitorScore, penaltyWinnerTeamId)
          if (ok) {
            setSuccessMsg('¡Marcador registrado exitosamente!')
            setTimeout(() => setSuccessMsg(null), 3500)
          }
          return ok
        }}
        isSaving={isRecordingScore}
        pointsPerWin={t.pointsPerWin}
        pointsPerDraw={t.pointsPerDraw}
        pointsPerLoss={t.pointsPerLoss}
        pointsPerPenaltyWin={t.pointsPerPenaltyWin}
      />

      {/* Modal para Sortear Siguiente Jornada */}
      <DrawRoundModal
        isOpen={showDrawRoundModal}
        onClose={() => {
          setShowDrawRoundModal(false)
          clearError()
        }}
        tournamentName={t.name}
        nextRoundNumber={nextRoundNumber}
        enrolledTeams={t.teams || []}
        matches={matches}
        hasReturnLeg={t.hasReturnLeg}
        isDrawing={isDrawingRound}
        error={error}
        onClearError={clearError}
        onDrawRound={handleDrawRound}
        onCreateFriendlyMatch={async (localId, visitorId, round) => {
          const created = await createFriendlyMatch(localId, visitorId, round)
          return Boolean(created)
        }}
      />
    </div>
  )
}

