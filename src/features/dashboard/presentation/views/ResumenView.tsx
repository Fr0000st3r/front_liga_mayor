import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  Trophy,
  Shield,
  ArrowRight,
  Calendar,
  MapPin,
  Users,
  Plus,
  Shuffle,
  Zap,
  CheckCircle2,
  AlertCircle,
  X,
  TrendingUp,
  UserPlus,
  Target,
  ArrowLeft,
  Repeat,
  Clock,
  Settings2,
  HelpCircle,
} from 'lucide-react'
import { Tournament, UpdateTournamentData } from '../../../tournaments/domain/entities/Tournament'
import { evaluateRegularPhaseStatus } from '../../../tournaments/domain/utils/regularPhaseStatus'
import { useTournamentDetail } from '../../../tournaments/application/hooks/useTournamentDetail'
import { useTeams } from '../../../teams/application/hooks/useTeams'
import { DrawRoundModal } from '../../../tournaments/presentation/components/DrawRoundModal'
import { EditTournamentRulesModal } from '../../../tournaments/presentation/components/EditTournamentRulesModal'
import { StandingsEvolutionChart } from '../../../tournaments/presentation/components/StandingsEvolutionChart'
import { Button } from '../../../../shared/ui/Button'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { getTeamPalette, resolveTeamLogoUrl } from '../../../../shared/ui/atoms/TeamLogo'
import type { TeamLogoVariants } from '../../../teams/domain/entities/Team'
import { MakeTorneoCard } from './MakeTorneoCard'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import { RESUMEN_DATA_TOUR, RESUMEN_NEW_TOUR } from '../../../../shared/onboarding/resumenTour'

export interface ResumenViewProps {
  leagueId?: number
  tournaments: Tournament[]
  selectedTournament: Tournament | null
  teamsCount: number
  venuesCount: number
  isLoading?: boolean
  onNavigateToView: (viewId: string) => void
  onTournamentCreated?: (tournamentId: number) => void
  onOpenSettings?: () => void
}

const MIN_TEAMS_FOR_FIRST_ROUND = 8

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  )
}

function useDominantLogoColor(
  teamId: number,
  name: string,
  logoUrl?: string | null,
  logoVariants?: TeamLogoVariants | null,
  precomputedColor?: string | null
): string {
  const fallback = getTeamPalette(name).accent
  const [dominantColor, setDominantColor] = useState<string>(precomputedColor || fallback)
  const effectiveUrl = resolveTeamLogoUrl({
    size: 'xs',
    logoUrl,
    logoVariants,
    teamId,
    name,
  })

  useEffect(() => {
    if (precomputedColor) {
      setDominantColor(precomputedColor)
      return
    }
    setDominantColor(fallback)
    if (!effectiveUrl) return

    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      if (cancelled) return
      try {
        const size = 24
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        ctx.drawImage(img, 0, 0, size, size)
        const { data } = ctx.getImageData(0, 0, size, size)

        let rSum = 0
        let gSum = 0
        let bSum = 0
        let weightSum = 0

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3]
          if (a < 80) continue
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]

          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const sat = max === 0 ? 0 : (max - min) / max
          const lum = (r + g + b) / 3

          // Priorizar colores vivos del escudo evitando blancos/negros puros
          if (lum > 240 || lum < 18) continue
          const weight = (0.25 + sat * 2.5) * (a / 255)
          rSum += r * weight
          gSum += g * weight
          bSum += b * weight
          weightSum += weight
        }

        if (weightSum > 0) {
          setDominantColor(rgbToHex(rSum / weightSum, gSum / weightSum, bSum / weightSum))
        }
      } catch {
        // Si el canvas está bloqueado por CORS, conservar el color de respaldo
      }
    }

    img.src = effectiveUrl
    return () => {
      cancelled = true
    }
  }, [effectiveUrl, fallback, precomputedColor])

  return dominantColor
}

const PlayersSilhouetteBg: React.FC<{ isSelected: boolean }> = ({ isSelected }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${isSelected ? 'opacity-45' : 'opacity-0'
      }`}
  >
    <img
      src="/players-silhouette.jpg"
      alt=""
      className="w-full h-full object-cover object-bottom mix-blend-screen select-none"
    />
    {/* Viñeta inferior suave para mantener legible el nombre del equipo */}
    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#081018]/90 via-[#081018]/40 to-transparent" />
  </div>
)

interface HeroTeamSelectCardProps {
  team: {
    id: number
    name: string
    logoUrl?: string | null
    logoVariants?: TeamLogoVariants | null
    dominantColor?: string | null
  }
  isSelected: boolean
  onToggle: (id: number) => void
  compact?: boolean
}

const HeroTeamSelectCard: React.FC<HeroTeamSelectCardProps> = ({
  team,
  isSelected,
  onToggle,
  compact = false,
}) => {
  const dominantColor = useDominantLogoColor(
    team.id,
    team.name,
    team.logoUrl,
    team.logoVariants,
    team.dominantColor
  )

  return (
    <button
      type="button"
      onClick={() => onToggle(team.id)}
      className={`relative overflow-hidden rounded-2xl border text-center transition-colors duration-300 group flex flex-col items-center justify-between cursor-pointer bg-gradient-to-b from-[#132133]/90 via-[#0D1623] to-[#080E16] ${compact ? 'p-4 min-h-[156px]' : 'p-5 sm:p-6 min-h-[200px]'
        } ${isSelected
          ? 'border-[#00E599] shadow-[0_0_25px_rgba(0,229,153,0.18)]'
          : 'border-[#1E2E42] hover:border-[#38BDF8]/60'
        }`}
    >
      {/* Barrido diagonal estilo marcador deportivo al seleccionar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-y-6 -inset-x-12 skew-x-[-22deg] transition-transform duration-500 ease-out ${isSelected ? 'translate-x-0' : '-translate-x-[125%]'
          }`}
        style={{
          background:
            'linear-gradient(90deg, rgba(0,229,153,0.14) 0%, rgba(0,229,153,0.24) 86%, rgba(199,255,0,0.55) 95%, rgba(199,255,0,0) 100%)',
        }}
      />

      {/* Silueta de jugadores de fondo al seleccionar */}
      <PlayersSilhouetteBg isSelected={isSelected} />

      {/* Acento diagonal deportivo en esquina inferior derecha al estar seleccionado */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 w-24 h-1 bg-gradient-to-r from-transparent via-[#00E599] to-[#c7ff00] transition-opacity duration-500 ${isSelected ? 'opacity-90' : 'opacity-0'
          }`}
      />

      {/* Efecto reflejo en hover solo mientras NO está seleccionado */}
      {!isSelected && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-none group-hover:transition-transform group-hover:duration-700 group-hover:ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg]"
        />
      )}

      {/* Glow ambiental de fondo: neutro/interfaz sin seleccionar, verde sutil al seleccionar */}
      <div
        className={`absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-opacity duration-500 ${isSelected ? 'bg-[#00E599]/20 opacity-100' : 'bg-[#38BDF8]/10 opacity-40 group-hover:opacity-75'
          }`}
      />

      {/* Indicador de selección en esquina superior */}
      <div className="relative z-10 w-full flex items-center justify-between">
        <span
          className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border transition-colors duration-300 ${isSelected
            ? 'bg-[#00E599]/20 border-[#00E599]/50 text-[#00E599] font-bold'
            : 'bg-[#0A121C]/80 border-[#1E2E42] text-gray-400'
            }`}
        >
          {isSelected ? 'Seleccionado' : 'Disponible'}
        </span>
        <span
          className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors duration-300 ${isSelected
            ? 'bg-[#00E599] border-[#00E599] text-[#080D14] shadow-[0_0_12px_rgba(0,229,153,0.5)]'
            : 'bg-[#0B131E]/80 border-[#2A3F59] text-transparent group-hover:border-[#38BDF8]/60'
            }`}
        >
          <CheckCircle2 className="w-4 h-4" />
        </span>
      </div>

      {/* Hero Shot del Logo: color de interfaz si no está seleccionado, color dominante si está seleccionado */}
      <div className="relative z-10 my-3 flex items-center justify-center">
        <TeamLogo
          teamId={team.id}
          name={team.name}
          logoUrl={team.logoUrl}
          logoVariants={team.logoVariants}
          size={compact ? 'xl' : '2xl'}
          disableHoverZoom
          style={
            isSelected
              ? {
                borderColor: dominantColor,
                boxShadow: `0 0 28px ${dominantColor}55, inset 0 0 18px ${dominantColor}30`,
                background: `linear-gradient(135deg, ${dominantColor}33 0%, #0D1C26 55%, #0A121D 100%)`,
              }
              : undefined
          }
          className={`${compact ? '[&>img]:p-2.5' : '[&>img]:p-3.5'} ${isSelected
            ? ''
            : '!bg-none !bg-[#0C1624] !border-[#21354E] group-hover:!border-[#38BDF8]/60 !text-[#38BDF8] !shadow-[0_8px_24px_rgba(14,165,233,0.12)]'
            }`}
        />
      </div>

      {/* Nombre prominente del equipo */}
      <div className="relative z-10 w-full">
        <p
          className={`font-heading font-extrabold uppercase tracking-wide text-white leading-tight line-clamp-2 ${compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
            }`}
        >
          {team.name}
        </p>
      </div>
    </button>
  )
}

const getTournamentStatusLabel = (status?: string) => {
  switch (status) {
    case 'draft':
      return 'Borrador'
    case 'in_progress':
      return 'En Curso'
    case 'completed':
      return 'Finalizado'
    case 'cancelled':
      return 'Cancelado'
    default:
      return status || 'Activo'
  }
}

export const ResumenView: React.FC<ResumenViewProps> = ({
  leagueId,
  tournaments,
  selectedTournament,
  teamsCount,
  venuesCount,
  isLoading = false,
  onNavigateToView,
  onTournamentCreated,
  onOpenSettings: _onOpenSettings,
}) => {
  const activeTournaments = tournaments.filter(
    (t) => t.isActive !== false && t.status !== 'cancelled' && t.status !== 'completed'
  )

  const targetTournament = selectedTournament || activeTournaments[0] || tournaments[0] || null

  const {
    tournament: detailedTournament,
    matches,
    standings,
    roundsSummary,
    isLoading: isLoadingDetail,
    isAddingTeams,
    isDrawingRound,
    isGeneratingPlayoffs,
    isUpdating,
    error,
    addTeams,
    drawRound,
    createFriendlyMatch,
    generatePlayoffs,
    updateTournament,
    clearError,
  } = useTournamentDetail(targetTournament?.id)

  const { teams: leagueTeams, isLoading: isLoadingLeagueTeams } = useTeams(leagueId)
  const { isLoaded: isOnboardingLoaded, startTour } = useOnboarding()

  const isMakeTorneoState = !isLoading && activeTournaments.length === 0

  useEffect(() => {
    if (!isOnboardingLoaded || isLoading || isLoadingDetail) return
    const timer = window.setTimeout(() => {
      startTour(isMakeTorneoState ? RESUMEN_NEW_TOUR : RESUMEN_DATA_TOUR)
    }, 500)
    return () => window.clearTimeout(timer)
  }, [isOnboardingLoaded, isLoading, isLoadingDetail, isMakeTorneoState, startTour])

  const [showCreateTournament, setShowCreateTournament] = useState(false)
  const [showDrawRoundModal, setShowDrawRoundModal] = useState(false)
  const [showEditRulesModal, setShowEditRulesModal] = useState(false)
  const [comingSoonFeature, setComingSoonFeature] = useState<string | null>(null)
  const [showVenuesModal, setShowVenuesModal] = useState(false)
  const [venueName, setVenueName] = useState('')
  const [venueAddress, setVenueAddress] = useState('')
  const [venueSurface, setVenueSurface] = useState('Pasto sintético')
  const [venueNotes, setVenueNotes] = useState('')
  const [venueFormError, setVenueFormError] = useState<string | null>(null)
  const [venueSavedMsg, setVenueSavedMsg] = useState<string | null>(null)
  const [localVenues, setLocalVenues] = useState<
    Array<{ id: number; name: string; address: string; surface: string }>
  >([])
  const [showEnrollPanel, setShowEnrollPanel] = useState(false)

  useEffect(() => {
    if (!showVenuesModal && !comingSoonFeature) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [showVenuesModal, comingSoonFeature])
  const [selectedTeamIds, setSelectedTeamIds] = useState<number[]>([])
  const [pastRoundsStrategy, setPastRoundsStrategy] = useState<'pending_matches' | 'loss_points'>(
    'pending_matches'
  )
  const [enrollValidation, setEnrollValidation] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const t = detailedTournament || targetTournament
  const isKnockout = t?.tournamentTypeId === 1 || t?.type === 'knockout'
  const typeName = t?.tournamentType?.name || (isKnockout ? 'Torneo Relámpago' : 'Todos contra Todos')
  const enrolledTeams = t?.teams || []
  const enrolledIds = new Set(enrolledTeams.map((team) => team.id))
  const availableTeams = leagueTeams.filter((team) => !enrolledIds.has(team.id))

  // Métricas de partidos y fechas
  const finishedMatches = matches.filter((m) => m.status === 'finished')
  const totalGoals = finishedMatches.reduce(
    (sum, m) => sum + (m.localScore ?? 0) + (m.visitorScore ?? 0),
    0
  )
  const avgGoals =
    finishedMatches.length > 0 ? (totalGoals / finishedMatches.length).toFixed(1) : '0.0'

  const totalRounds = matches.length > 0 ? Math.max(...matches.map((m) => m.round)) : 0
  const activeRoundNumber = roundsSummary?.activeRound || totalRounds || 1
  const nextRoundNumber = (roundsSummary?.totalRoundsGenerated || totalRounds || 0) + 1

  // Fase regular vs Liguilla (evaluación dinámica)
  const regularEval = t ? evaluateRegularPhaseStatus(t, matches, roundsSummary, enrolledTeams) : null
  const isRegularFinished = regularEval?.isRegularFinished ?? false
  const playoffMatches = regularEval?.playoffMatches ?? []

  const teamCount = enrolledTeams.length
  const expectedRegularMatches =
    teamCount >= 2
      ? isKnockout
        ? (teamCount - 1) * (t?.hasReturnLeg ? 2 : 1)
        : ((teamCount * (teamCount - 1)) / 2) * (t?.hasReturnLeg ? 2 : 1)
      : 0
  const expectedTotalMatches = Math.max(
    matches.length,
    expectedRegularMatches + playoffMatches.length
  )
  const progressPercent =
    expectedTotalMatches > 0
      ? Math.min(100, Math.round((finishedMatches.length / expectedTotalMatches) * 100))
      : 0
  const hasPlayoffsGenerated = playoffMatches.length > 0
  const stageName = t?.currentStage?.name || ''
  const isPlayoffsStage = /(liguilla|cuartos|semifinal|final|eliminatoria)/i.test(stageName)

  // Regla de estrategia para inscripción en torneo en curso
  const lastFinishedRound =
    finishedMatches.length > 0 ? Math.max(...finishedMatches.map((m) => m.round)) : 0
  const halfRound = totalRounds > 0 ? Math.ceil(totalRounds / 2) : 0
  const maxAllowedRoundForDouble = Math.max(0, halfRound - 2)
  const isPendingMatchesAllowed =
    totalRounds === 0 || lastFinishedRound <= maxAllowedRoundForDouble
  const isTournamentInProgress = t?.status === 'in_progress' || matches.length > 0

  useEffect(() => {
    if (!isPendingMatchesAllowed && pastRoundsStrategy === 'pending_matches') {
      setPastRoundsStrategy('loss_points')
    }
  }, [isPendingMatchesAllowed, pastRoundsStrategy])

  // Partidos de la fecha activa para vista previa
  const activeRoundMatches = matches.filter((m) => m.round === activeRoundNumber).slice(0, 4)
  const pendingInActiveRound = matches.filter(
    (m) => m.round === activeRoundNumber && m.status !== 'finished'
  ).length

  // Top 5 de la tabla general
  const topStandings = (standings?.standings || []).slice(0, 5)

  const handleToggleTeam = (id: number) => {
    setEnrollValidation(null)
    setSelectedTeamIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleToggleSelectAllAvailable = () => {
    setEnrollValidation(null)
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

    if (selectedTeamIds.length === 0) {
      setEnrollValidation('Selecciona al menos un equipo para inscribir en el torneo.')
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
      setSuccessMsg(`¡${count} equipo(s) inscrito(s) al torneo con éxito!`)
      setTimeout(() => setSuccessMsg(null), 4000)
    }
  }

  const handleDrawRound = async (teamIds: number[], oddTeamId?: number): Promise<boolean> => {
    clearError()
    setSuccessMsg(null)
    const result = await drawRound(teamIds, oddTeamId)
    if (result) {
      setSuccessMsg(
        `¡Fecha ${result.round} sorteada con éxito! Se programaron ${result.totalMatches} partidos.`
      )
      setTimeout(() => setSuccessMsg(null), 5000)
      return true
    }
    return false
  }

  const handleGeneratePlayoffs = async () => {
    clearError()
    setSuccessMsg(null)
    const result = await generatePlayoffs()
    if (result) {
      setSuccessMsg(
        `¡Fase de Liguilla generada! Se programaron ${result.totalMatches} partidos para ${result.stage.name}.`
      )
      setTimeout(() => setSuccessMsg(null), 5000)
    }
  }

  const handleUpdateRules = async (data: UpdateTournamentData): Promise<Tournament | null> => {
    clearError()
    setSuccessMsg(null)
    const updated = await updateTournament(data)
    if (updated) {
      setSuccessMsg('¡Reglas del torneo actualizadas con éxito!')
      setTimeout(() => setSuccessMsg(null), 4000)
    }
    return updated
  }

  // 1. ESTADO "makeTorneo": Sin torneos activos o creando uno nuevo
  if ((!isLoading && activeTournaments.length === 0) || showCreateTournament) {
    return (
      <div className="space-y-4 animate-fadeIn">
        {showCreateTournament && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowCreateTournament(false)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-gray-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al Resumen de Torneo
            </button>
          </div>
        )}
        <MakeTorneoCard
          leagueId={leagueId}
          onTournamentCreated={(id) => {
            setShowCreateTournament(false)
            onTournamentCreated?.(id)
          }}
          onNavigateToTeams={() => onNavigateToView('equipos')}
        />
      </div>
    )
  }

  if (!t) {
    return null
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Alertas de éxito / error */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599] text-xs flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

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

      {/* 1. HERO UNIFICADO CON INFORMACIÓN PRIORITARIA DEL TORNEO ACTIVO */}
      <section
        data-tour="resumen-tournament-header"
        className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-[#080D14] border border-[#1E2E42] p-6 sm:p-8 lg:p-9 shadow-2xl"
      >
        {/* Fotografía nocturna del campo */}
        <div
          className="absolute inset-0 bg-cover bg-left sm:bg-right-center mix-blend-screen opacity-60 sm:opacity-70 pointer-events-none"
          style={{
            backgroundImage: `url('/img_test_tournament.png')`,
          }}
        />

        {/* Gradientes y Viñetas de Contraste */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080D14] via-[#080D14]/80 to-[#080D14]/35 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080D14]/90 via-transparent to-[#080D14]/35 pointer-events-none" />
        <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#00E599]/50 to-transparent opacity-75" />
        <div className="absolute -left-20 -top-20 w-96 h-96 bg-[#00E599]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          {/* Fila superior: Estado del torneo y acceso a ajustes de liga */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#c7ff00] font-bold">
                // RESUMEN DE TORNEO
              </span>
              {t.currentStage && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[10px] font-bold text-[#38BDF8] backdrop-blur-sm">
                  {t.currentStage.name}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#00E599]/15 border border-[#00E599]/30 text-[10px] font-bold text-[#00E599] backdrop-blur-sm">
                {t.status === 'in_progress' ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E599] animate-ping" />
                ) : (
                  <CheckCircle2 className="w-3 h-3" />
                )}
                {getTournamentStatusLabel(t.status)}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startTour(RESUMEN_DATA_TOUR, { force: true })}
                title="Ver guía de esta sección"
                aria-label="Ver guía de esta sección"
                className="p-2 bg-[#0E1520]/85 hover:bg-[#1A2636] text-gray-300 hover:text-[#c7ff00] rounded-xl border border-[#21354A] hover:border-[#c7ff00]/50 transition-all shadow-lg backdrop-blur-md cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Fila principal: Título y reglas del torneo (prioridad) + Acciones */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-3 min-w-0">
              <h1 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl uppercase text-white tracking-tight leading-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] flex items-center gap-3">
                <Trophy className="w-7 h-7 sm:w-8 sm:h-8 text-[#c7ff00] shrink-0" />
                <span className="truncate">
                  <span className="text-gray-300 font-extrabold">Torneo ·</span> {t.name}
                </span>
              </h1>

              {/* Pills de reglas del torneo */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-200">
                <span
                  title="Formato de competencia del torneo"
                  className="px-2.5 py-1 rounded-lg bg-[#142030]/90 border border-[#21354A] font-medium backdrop-blur-sm cursor-help"
                >
                  {typeName}
                </span>
                {!isKnockout && (
                  <>
                    <span
                      title={
                        t.hasReturnLeg
                          ? 'Cada equipo se enfrenta dos veces (local y visitante)'
                          : 'Cada equipo se enfrenta una sola vez en Fase Regular'
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#142030]/90 border border-[#21354A] backdrop-blur-sm cursor-help"
                    >
                      <Repeat className="w-3 h-3 text-[#38BDF8]" />
                      {t.hasReturnLeg ? 'Ida y vuelta' : 'Solo ida'}
                    </span>
                    <span
                      title={`Puntos: ${t.pointsPerWin ?? 3} por ganar, ${t.pointsPerDraw ?? 1} por empatar, ${t.pointsPerLoss ?? 0} por perder y ${t.pointsPerPenaltyWin ?? 0} extra por ganar en penales`}
                      className="px-2.5 py-1 rounded-lg bg-[#142030]/90 border border-[#21354A] font-mono text-[10px] backdrop-blur-sm cursor-help"
                    >
                      {t.pointsPerWin ?? 3}G / {t.pointsPerDraw ?? 1}E / {t.pointsPerLoss ?? 0}P / {t.pointsPerPenaltyWin ?? 0}Pen
                    </span>
                  </>
                )}
                {t.hasPlayoffs && (
                  <span
                    title={`Los mejores ${t.playoffTeamsCount || 8} equipos de la tabla clasifican a la fase final`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#142030]/90 border border-[#21354A] text-[#00E599] backdrop-blur-sm cursor-help"
                  >
                    <Zap className="w-3 h-3" />
                    Liguilla Top {t.playoffTeamsCount || 8}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={Plus}
                iconPosition="left"
                onClick={() => setComingSoonFeature('Nuevo Torneo')}
              >
                Nuevo Torneo
              </Button>
              <span data-tour="resumen-edit-rules-btn" className="inline-flex">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={Settings2}
                  iconPosition="left"
                  onClick={() => setShowEditRulesModal(true)}
                >
                  Editar Reglas
                </Button>
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={Calendar}
                iconPosition="left"
                onClick={() => onNavigateToView('fixture')}
              >
                Rol de juegos
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* MODO PROTAGONISTA SIN EQUIPOS INSCRITOS */}
      {!isLoadingDetail && enrolledTeams.length === 0 ? (
        <section
          data-tour="resumen-participants"
          className="rounded-3xl bg-[#0B131E]/95 border border-[#1E2E42] p-6 sm:p-8 shadow-2xl flex flex-col justify-between gap-6 min-h-[calc(100vh-370px)] relative overflow-hidden"
        >
          <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#38BDF8]/70 to-transparent" />

          <form onSubmit={handleEnrollTeams} className="flex flex-col flex-1 justify-between gap-6 relative z-10">
            {/* Encabezado y aviso de torneo sin equipos */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1A283A]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                    Equipos Participantes
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold text-amber-300">
                    0 inscritos
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-300">
                  Aún no hay equipos inscritos en este torneo. Selecciona los clubes de tu liga para
                  inscribirlos; necesitas al menos{' '}
                  <strong className="text-[#c7ff00]">{MIN_TEAMS_FOR_FIRST_ROUND} equipos</strong>{' '}
                  para poder sortear los encuentros de la Fecha 1.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div
                  className={`px-3.5 py-2 rounded-xl border text-xs font-mono font-bold ${selectedTeamIds.length >= MIN_TEAMS_FOR_FIRST_ROUND
                    ? 'bg-[#00E599]/15 border-[#00E599]/40 text-[#00E599]'
                    : 'bg-[#121E2E] border-[#21354A] text-gray-300'
                    }`}
                >
                  Seleccionados: {selectedTeamIds.length} / {MIN_TEAMS_FOR_FIRST_ROUND} mín.
                </div>

                {availableTeams.length > 0 && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleToggleSelectAllAvailable}
                  >
                    {selectedTeamIds.length === availableTeams.length
                      ? 'Limpiar selección'
                      : `Seleccionar todos (${availableTeams.length})`}
                  </Button>
                )}
              </div>
            </div>

            {/* Grid Hero Shot de equipos disponibles en la liga */}
            {isLoadingLeagueTeams ? (
              <div className="flex-1 flex items-center justify-center py-12">
                <p className="text-sm text-gray-400">Cargando equipos registrados en la liga...</p>
              </div>
            ) : availableTeams.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 rounded-2xl bg-[#0F1722]/80 border border-dashed border-[#243B55] space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[#38BDF8] flex items-center justify-center">
                  <Shield className="w-7 h-7" />
                </div>
                <div className="space-y-1 max-w-md">
                  <h3 className="text-base font-bold text-white">
                    No hay equipos registrados en tu liga
                  </h3>
                  <p className="text-xs text-gray-400">
                    Primero registra los clubes de tu liga (mínimo {MIN_TEAMS_FOR_FIRST_ROUND} para
                    iniciar la Fecha 1) y luego vuelve aquí para inscribirlos al torneo.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  icon={Plus}
                  iconPosition="left"
                  onClick={() => onNavigateToView('equipos')}
                >
                  Ir a Equipos para registrar clubes
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {availableTeams.map((team) => (
                  <HeroTeamSelectCard
                    key={team.id}
                    team={team}
                    isSelected={selectedTeamIds.includes(team.id)}
                    onToggle={handleToggleTeam}
                  />
                ))}
              </div>
            )}

            {/* Barra inferior de confirmación */}
            {availableTeams.length > 0 && (
              <div className="pt-4 border-t border-[#1A283A] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-gray-300">
                  {enrollValidation ? (
                    <span className="text-rose-400 font-medium">{enrollValidation}</span>
                  ) : selectedTeamIds.length >= MIN_TEAMS_FOR_FIRST_ROUND ? (
                    <span className="text-[#00E599] font-medium">
                      ¡Excelente! Con {selectedTeamIds.length} equipos podrás sortear la Fecha 1
                      al terminar la inscripción.
                    </span>
                  ) : (
                    <span>
                      Te faltan{' '}
                      <strong className="text-white">
                        {MIN_TEAMS_FOR_FIRST_ROUND - selectedTeamIds.length}
                      </strong>{' '}
                      equipo(s) para alcanzar el mínimo de {MIN_TEAMS_FOR_FIRST_ROUND} y habilitar
                      el sorteo de la Fecha 1.
                    </span>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={UserPlus}
                  iconPosition="left"
                  isLoading={isAddingTeams}
                  disabled={selectedTeamIds.length === 0}
                  className="w-full sm:w-auto"
                >
                  Inscribir {selectedTeamIds.length} equipo(s) al torneo
                </Button>
              </div>
            )}
          </form>
        </section>
      ) : (
        <>
          {/* 2. BARRA DE KPIs DEL TORNEO */}
          <div data-tour="resumen-kpis" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="hidden sm:block text-left p-5 rounded-2xl bg-[#0F1722]/90 border border-[#1E2E42] hover:border-[#38BDF8]/50 transition-all group">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="font-mono uppercase tracking-wider text-[10px]">Equipos</span>
                <Shield className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-black text-white font-mono">
                  {isLoadingDetail ? '...' : enrolledTeams.length}
                </span>
                <span className="text-[11px] text-gray-400">/ {teamsCount} en liga</span>
              </div>
              <button
                type="button"
                onClick={() => setShowEnrollPanel(true)}
                className="mt-2 inline-block text-[11px] text-[#38BDF8] hover:underline cursor-pointer"
              >
                + Inscribir equipos
              </button>
            </div>

            <div className="text-left p-5 rounded-2xl bg-[#0F1722]/90 border border-[#1E2E42] hover:border-[#c7ff00]/50 transition-all group">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="font-mono uppercase tracking-wider text-[10px]">Fechas</span>
                <Calendar className="w-4 h-4 text-[#c7ff00]" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-black text-white font-mono">{totalRounds}</span>
                <span className="text-[11px] text-gray-400">
                  {matches.length > 0 ? `${progressPercent}% del torneo` : 'Sin sortear'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToView('fixture')}
                className="mt-2 inline-block text-[11px] text-[#c7ff00] hover:underline cursor-pointer"
              >
                {finishedMatches.length}/{matches.length} partidos finalizados
              </button>

              {matches.length > 0 && !(t.hasPlayoffs && isRegularFinished && !hasPlayoffsGenerated) && (
                <div className="sm:hidden mt-3 pt-3 border-t border-[#1E2E42] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                        pendingInActiveRound > 0
                          ? 'bg-[#c7ff00]/10 border-[#c7ff00]/20 text-[#c7ff00]'
                          : 'bg-[#00E599]/10 border-[#00E599]/20 text-[#00E599]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white leading-tight truncate">
                        Fecha {activeRoundNumber} en curso
                      </p>
                      <p className={`text-[10px] font-medium ${pendingInActiveRound > 0 ? 'text-amber-300' : 'text-[#00E599]'}`}>
                        {pendingInActiveRound > 0
                          ? `Faltan ${pendingInActiveRound} ${pendingInActiveRound === 1 ? 'partido' : 'partidos'}`
                          : 'Marcadores registrados'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:block text-left p-5 rounded-2xl bg-[#0F1722]/90 border border-[#1E2E42] hover:border-[#00E599]/50 transition-all group">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="font-mono uppercase tracking-wider text-[10px]">Goles</span>
                <Target className="w-4 h-4 text-[#00E599]" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-black text-white font-mono">{totalGoals}</span>
                <span className="text-[11px] text-gray-400">{avgGoals} / partido</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToView('tabla')}
                className="mt-2 inline-block text-[11px] text-[#00E599] hover:underline cursor-pointer"
              >
                Ver tabla general →
              </button>
            </div>

            {/* Card de Sedes oculta temporalmente */}
            {false && (
              <div className="text-left p-5 rounded-2xl bg-[#0F1722]/90 border border-[#1E2E42] hover:border-amber-400/50 transition-all group">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span className="font-mono uppercase tracking-wider text-[10px]">Sedes</span>
                  <MapPin className="w-4 h-4 text-amber-400" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white font-mono">
                    {venuesCount + localVenues.length}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {venuesCount + localVenues.length === 1 ? 'Cancha activa' : 'Canchas activas'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVenueFormError(null)
                    setVenueSavedMsg(null)
                    setShowVenuesModal(true)
                  }}
                  className="mt-2 inline-block text-[11px] text-amber-400 hover:underline cursor-pointer"
                >
                  Configurar sedes →
                </button>
              </div>
            )}
          </div>

          {/* 3. BANNER CONTEXTUAL DE SIGUIENTE PASO */}
          <div data-tour="resumen-next-step">
            {!isKnockout && enrolledTeams.length < MIN_TEAMS_FOR_FIRST_ROUND && matches.length === 0 && (
              <div className="p-4 rounded-2xl bg-[#122032] border border-[#243B55] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/15 text-[#38BDF8] flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">
                      Faltan {MIN_TEAMS_FOR_FIRST_ROUND - enrolledTeams.length} equipo(s) para sortear la Fecha 1
                    </h4>
                    <p className="text-[11px] text-gray-300">
                      Tienes {enrolledTeams.length} de {MIN_TEAMS_FOR_FIRST_ROUND} equipos mínimos inscritos para poder sortear los encuentros de la primera fecha.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={UserPlus}
                  iconPosition="left"
                  onClick={() => setShowEnrollPanel(true)}
                  className="w-full sm:w-auto"
                >
                  Inscribir Equipos
                </Button>
              </div>
            )}

            {!isKnockout && enrolledTeams.length >= MIN_TEAMS_FOR_FIRST_ROUND && matches.length === 0 && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#00E599]/15 via-[#122438] to-[#38BDF8]/15 border border-[#00E599]/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00E599]/20 text-[#00E599] flex items-center justify-center shrink-0">
                    <Shuffle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">
                      ¡{enrolledTeams.length} equipos listos para iniciar!
                    </h4>
                    <p className="text-[11px] text-gray-300">
                      Sortea y genera la Fecha 1 para comenzar el rol de juegos.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={Shuffle}
                  iconPosition="left"
                  isLoading={isDrawingRound}
                  onClick={() => setShowDrawRoundModal(true)}
                  className="w-full sm:w-auto"
                >
                  ⚡ Sortear Fecha 1
                </Button>
              </div>
            )}

            {t.hasPlayoffs && isRegularFinished && !hasPlayoffsGenerated && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#00E599]/20 via-[#132A3B] to-[#38BDF8]/20 border border-[#00E599]/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00E599]/20 text-[#00E599] flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Fase Regular Concluida</h4>
                    <p className="text-[11px] text-gray-300">
                      Ya puedes generar los cruces de Liguilla para los mejores {t.playoffTeamsCount || 8}{' '}
                      clasificados.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={Zap}
                  iconPosition="left"
                  isLoading={isGeneratingPlayoffs}
                  onClick={handleGeneratePlayoffs}
                  className="w-full sm:w-auto"
                >
                  🏆 Generar Liguilla
                </Button>
              </div>
            )}

            {matches.length > 0 && !(t.hasPlayoffs && isRegularFinished && !hasPlayoffsGenerated) && (
              <div className="hidden sm:flex p-4 rounded-2xl bg-[#0F1722]/90 border border-[#1E2E42] flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${pendingInActiveRound > 0
                      ? 'bg-[#c7ff00]/10 border-[#c7ff00]/20 text-[#c7ff00]'
                      : 'bg-[#00E599]/10 border-[#00E599]/20 text-[#00E599]'
                      }`}
                  >
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
                // FECHA ACTIVA
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-white leading-tight">
                      Fecha {activeRoundNumber} en curso
                    </h4>
                  </div>
                </div>

                {pendingInActiveRound > 0 ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-amber-300 shrink-0">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-xs font-semibold">
                      Faltan <span className="font-mono font-bold">{pendingInActiveRound}</span>{' '}
                      {pendingInActiveRound === 1 ? 'partido por registrar' : 'partidos por registrar'}
                    </span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#00E599]/10 border border-[#00E599]/25 text-[#00E599] shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-xs font-semibold">
                      Todos los marcadores registrados
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* PANEL INLINE DE INSCRIPCIÓN DE EQUIPOS */}
          </div>
          {showEnrollPanel && (
            <form
              onSubmit={handleEnrollTeams}
              className="p-5 rounded-3xl bg-[#0B131E] border border-[#1E2E42] space-y-4 animate-fadeIn"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#00E599]" />
                  <h3 className="text-sm font-bold text-white">Inscribir Equipos al Torneo</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowEnrollPanel(false)
                    setEnrollValidation(null)
                  }}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isLoadingLeagueTeams ? (
                <p className="text-xs text-gray-400">Cargando equipos de la liga...</p>
              ) : availableTeams.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-[#111C2B] border border-[#1E2E42]">
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Todos los equipos registrados de la liga ya están inscritos en este torneo. Si te
                    falta algún equipo, puedes agregarlo en la sección{' '}
                    <button
                      type="button"
                      onClick={() => onNavigateToView('equipos')}
                      className="text-[#00E599] hover:text-[#c7ff00] font-semibold underline underline-offset-2 transition-colors cursor-pointer"
                    >
                      Equipos y Jugadores
                    </button>
                    .
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-h-96 overflow-y-auto pr-1">
                    {availableTeams.map((team) => (
                      <HeroTeamSelectCard
                        key={team.id}
                        team={team}
                        isSelected={selectedTeamIds.includes(team.id)}
                        onToggle={handleToggleTeam}
                        compact
                      />
                    ))}
                  </div>

                  {isTournamentInProgress && (
                    <div className="p-3.5 rounded-xl bg-[#111C2B] border border-[#1E2E42] space-y-2">
                      <p className="text-xs font-semibold text-white">
                        Estrategia para fechas pasadas
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={!isPendingMatchesAllowed}
                          onClick={() => setPastRoundsStrategy('pending_matches')}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all ${pastRoundsStrategy === 'pending_matches'
                            ? 'bg-[#00E599]/15 border-[#00E599]/50 text-white'
                            : 'bg-[#0F1722] border-[#1E2E42] text-gray-400'
                            } ${!isPendingMatchesAllowed ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <span className="font-bold block">Partidos Pendientes</span>
                          <span className="text-[11px] text-gray-400">
                            {isPendingMatchesAllowed
                              ? 'Genera partidos atrasados como fechas dobles.'
                              : `Solo disponible hasta la Fecha ${maxAllowedRoundForDouble}.`}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPastRoundsStrategy('loss_points')}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all ${pastRoundsStrategy === 'loss_points'
                            ? 'bg-[#00E599]/15 border-[#00E599]/50 text-white'
                            : 'bg-[#0F1722] border-[#1E2E42] text-gray-400'
                            }`}
                        >
                          <span className="font-bold block">Puntos Perdidos</span>
                          <span className="text-[11px] text-gray-400">
                            Se integra desde la fecha actual sin partidos atrasados.
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {enrollValidation && <p className="text-xs text-rose-400">{enrollValidation}</p>}

                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowEnrollPanel(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" variant="primary" size="sm" isLoading={isAddingTeams}>
                      Confirmar Inscripción ({selectedTeamIds.length})
                    </Button>
                  </div>
                </>
              )}
            </form>
          )}

          {/* 4. VISTA PREVIA EN VIVO (TOP TABLA + FECHA ACTIVA) */}
          <div data-tour="resumen-live-preview" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Columna Izquierda: Top 5 Tabla General */}
            <div className="rounded-3xl bg-[#0F1722]/90 border border-[#1E2E42] p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#00E599]" />
                  <h3 className="text-sm font-bold text-white">Top Clasificación</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToView('tabla')}
                  className="text-xs font-semibold text-[#00E599] hover:underline flex items-center gap-1"
                >
                  Ver tabla completa
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {isKnockout ? (
                <p className="text-xs text-gray-400 py-6 text-center">
                  Este torneo es de eliminación directa; consulta los cruces en Rol de juegos.
                </p>
              ) : topStandings.length === 0 ? (
                <p className="text-xs text-gray-400 py-6 text-center">
                  Aún no hay posiciones registradas. Registra los primeros marcadores para ver el Top.
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-12 items-center text-[10px] font-mono uppercase text-gray-500 px-3">
                    <span className="col-span-1">#</span>
                    <span className="col-span-5">Equipo</span>
                    <div className="col-span-6 grid grid-cols-4 text-center">
                      <span>JJ</span>
                      <span>JG</span>
                      <span>JP</span>
                      <span>PTS</span>
                    </div>
                  </div>
                  {topStandings.map((row, idx) => {
                    const rank = row.position || idx + 1
                    const isTop1 = rank === 1
                    const isTop2 = rank === 2
                    const isTop3 = rank === 3
                    const isPodium = isTop1 || isTop2 || isTop3

                    const rowClasses = isTop1
                      ? 'bg-gradient-to-r from-amber-500/15 via-[#162334] to-[#131E2E] border-amber-400/45 shadow-[0_0_16px_rgba(245,158,11,0.12)]'
                      : isTop2
                        ? 'bg-gradient-to-r from-slate-300/10 via-[#152233] to-[#131E2E] border-slate-300/35'
                        : isTop3
                          ? 'bg-gradient-to-r from-orange-500/10 via-[#152233] to-[#131E2E] border-orange-400/35'
                          : 'bg-[#131E2E] border-[#1C2C40]'

                    const badgeClasses = isTop1
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/45'
                      : isTop2
                        ? 'bg-slate-300/15 text-slate-200 border border-slate-300/35'
                        : isTop3
                          ? 'bg-orange-500/15 text-orange-300 border border-orange-400/35'
                          : row.isQualifiedForPlayoffs
                            ? 'text-[#00E599]'
                            : 'text-gray-400'

                    return (
                      <div
                        key={row.teamId}
                        className={`grid grid-cols-12 items-center px-3 py-2.5 rounded-xl border text-xs ${rowClasses}`}
                      >
                        <div className="col-span-1">
                          <span
                            className={`inline-flex items-center justify-center font-mono font-black ${isPodium ? 'w-5 h-5 rounded-md text-[11px]' : ''
                              } ${badgeClasses}`}
                          >
                            {rank}
                          </span>
                        </div>
                        <div className="col-span-5 flex items-center gap-2 min-w-0">
                          <TeamLogo
                            teamId={row.teamId}
                            name={row.teamName}
                            logoUrl={row.teamLogo}
                            logoVariants={row.teamLogoVariants}
                            size="xs"
                          />
                          <span
                            className={`truncate ${isPodium ? 'text-white font-bold' : 'text-white font-medium'
                              }`}
                          >
                            {row.teamName}
                          </span>
                        </div>
                        <div className="col-span-6 grid grid-cols-4 items-center text-center font-mono">
                          <span className="text-gray-300">{row.played}</span>
                          <span className="text-gray-300">{row.won}</span>
                          <span className="text-gray-300">{row.lost}</span>
                          <span className="font-bold text-[#c7ff00]">{row.points}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Columna Derecha: Partidos de la Fecha Activa */}
            <div className="rounded-3xl bg-[#0F1722]/90 border border-[#1E2E42] p-5 sm:p-6 flex flex-col justify-start space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#38BDF8]" />
                  <h3 className="text-sm font-bold text-white">
                    {matches.length > 0 ? `Fecha ${activeRoundNumber}` : 'Próximos Partidos'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToView('fixture')}
                  className="text-xs font-semibold text-[#38BDF8] hover:underline flex items-center gap-1"
                >
                  Ir al rol de juegos
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {activeRoundMatches.length === 0 ? (
                <p className="text-xs text-gray-400 py-6 text-center">
                  Aún no hay partidos programados en este torneo.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {activeRoundMatches.map((match) => {
                    const isFinished = match.status === 'finished'
                    return (
                      <div
                        key={match.id}
                        className="p-3 rounded-xl bg-[#131E2E] border border-[#1C2C40] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <TeamLogo
                            teamId={match.localTeam?.id || match.teamLocalId}
                            name={match.localTeam?.name}
                            logoUrl={match.localTeam?.logoUrl}
                            logoVariants={match.localTeam?.logoVariants}
                            size="xs"
                          />
                          <span className="text-white font-medium truncate">
                            {match.localTeam?.name || `Equipo #${match.teamLocalId}`}
                          </span>
                        </div>

                        <div className="px-2.5 py-1 rounded-lg bg-[#0A111B] border border-[#1E2E42] font-mono font-bold shrink-0">
                          {isFinished ? (
                            <span className="text-[#00E599]">
                              {match.localScore ?? 0} - {match.visitorScore ?? 0}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-[10px]">VS</span>
                          )}
                        </div>

                        <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                          <span className="text-white font-medium truncate text-right">
                            {match.visitorTeam?.name || `Equipo #${match.teamVisitorId}`}
                          </span>
                          <TeamLogo
                            teamId={match.visitorTeam?.id || match.teamVisitorId}
                            name={match.visitorTeam?.name}
                            logoUrl={match.visitorTeam?.logoUrl}
                            logoVariants={match.visitorTeam?.logoVariants}
                            size="xs"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 5. EVOLUCIÓN DE POSICIONES POR FECHA */}
          <div data-tour="resumen-participants" className="hidden sm:block">
            <StandingsEvolutionChart
              matches={matches}
              pointsPerWin={t.pointsPerWin}
              pointsPerDraw={t.pointsPerDraw}
              pointsPerLoss={t.pointsPerLoss}
              pointsPerPenaltyWin={t.pointsPerPenaltyWin}
            />
          </div>
        </>
      )}

      {/* Modal de Sorteo de Fecha */}
      <DrawRoundModal
        isOpen={showDrawRoundModal}
        onClose={() => {
          setShowDrawRoundModal(false)
          clearError()
        }}
        tournamentName={t.name}
        nextRoundNumber={nextRoundNumber}
        enrolledTeams={enrolledTeams}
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

      {/* Modal de Edición de Reglas del Torneo */}
      <EditTournamentRulesModal
        isOpen={showEditRulesModal}
        onClose={() => setShowEditRulesModal(false)}
        tournament={t}
        isPlayoffsStage={isPlayoffsStage}
        isSaving={isUpdating}
        onSave={handleUpdateRules}
      />

      {/* Modal de Configurar Sedes (Vista previa UI) */}
      {showVenuesModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
            onClick={() => setShowVenuesModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="venues-modal-title"
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-[#0F1722] border border-[#1E2E42] p-6 shadow-2xl relative overflow-hidden space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-80" />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                    // SEDES Y CANCHAS
                    </span>
                    <h3 id="venues-modal-title" className="text-lg font-extrabold text-white">
                      Configurar Sedes
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVenuesModal(false)}
                  aria-label="Cerrar configurar sedes"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {venueSavedMsg && (
                <div className="p-3 rounded-xl bg-[#00E599]/15 border border-[#00E599]/40 text-[#00E599] text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{venueSavedMsg}</span>
                </div>
              )}

              {venueFormError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{venueFormError}</span>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setVenueFormError(null)
                  setVenueSavedMsg(null)

                  const trimmedName = venueName.trim()
                  if (!trimmedName) {
                    setVenueFormError('Ingresa el nombre de la sede o cancha.')
                    return
                  }

                  setLocalVenues((prev) => [
                    ...prev,
                    {
                      id: Date.now(),
                      name: trimmedName,
                      address: venueAddress.trim() || 'Ubicación por definir',
                      surface: venueSurface,
                    },
                  ])
                  setVenueName('')
                  setVenueAddress('')
                  setVenueNotes('')
                  setVenueSavedMsg('Sede guardada')
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-300">
                    Nombre de la sede / cancha *
                  </label>
                  <input
                    type="text"
                    value={venueName}
                    onChange={(e) => {
                      setVenueName(e.target.value)
                      setVenueFormError(null)
                    }}
                    placeholder="Ej. Campo Deportivo Norte #1"
                    className="w-full rounded-xl bg-[#091019] border border-[#21354A] px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-300">
                      Dirección o referencia
                    </label>
                    <input
                      type="text"
                      value={venueAddress}
                      onChange={(e) => setVenueAddress(e.target.value)}
                      placeholder="Ej. Av. Central 450"
                      className="w-full rounded-xl bg-[#091019] border border-[#21354A] px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-300">
                      Tipo de superficie
                    </label>
                    <select
                      value={venueSurface}
                      onChange={(e) => setVenueSurface(e.target.value)}
                      className="w-full rounded-xl bg-[#091019] border border-[#21354A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="Pasto sintético">Pasto sintético</option>
                      <option value="Pasto natural">Pasto natural</option>
                      <option value="Fútbol rápido">Fútbol rápido</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-300">
                    Notas u horarios disponibles
                  </label>
                  <input
                    type="text"
                    value={venueNotes}
                    onChange={(e) => setVenueNotes(e.target.value)}
                    placeholder="Ej. Sábados y domingos de 8:00 a 18:00 hrs"
                    className="w-full rounded-xl bg-[#091019] border border-[#21354A] px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400"
                  />
                </div>

                {localVenues.length > 0 && (
                  <div className="pt-1 space-y-2">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400">
                      Sedes agregadas ({localVenues.length})
                    </p>
                    <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                      {localVenues.map((v) => (
                        <div
                          key={v.id}
                          className="px-3 py-2 rounded-xl bg-[#131E2E] border border-[#1E2E42] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate">{v.name}</p>
                            <p className="text-[11px] text-gray-400 truncate">{v.address}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/25 text-amber-300 text-[10px] shrink-0">
                            {v.surface}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-2 border-t border-[#1A283A]">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowVenuesModal(false)}
                  >
                    Cerrar
                  </Button>
                  <Button type="submit" variant="primary" size="sm" icon={MapPin} iconPosition="left">
                    Guardar sede
                  </Button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Modal de aviso Próximamente */}
      {comingSoonFeature &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
            onClick={() => setComingSoonFeature(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="coming-soon-title"
          >
            <div
              className="w-full max-w-md rounded-3xl bg-[#0F1722] border border-[#1E2E42] p-6 shadow-2xl relative overflow-hidden space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#c7ff00] to-transparent opacity-80" />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#c7ff00]/15 border border-[#c7ff00]/30 text-[#c7ff00] flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#c7ff00] font-bold">
                    // AVISO
                    </span>
                    <h3 id="coming-soon-title" className="text-lg font-extrabold text-white">
                      Próximamente
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setComingSoonFeature(null)}
                  aria-label="Cerrar aviso"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                La función <strong className="text-white">{comingSoonFeature}</strong> estará
                disponible próximamente.
              </p>

              <div className="flex justify-end pt-1">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setComingSoonFeature(null)}
                >
                  Entendido
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}

export default ResumenView
