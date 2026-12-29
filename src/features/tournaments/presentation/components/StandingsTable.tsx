import React, { useEffect, useState } from 'react'
import {
  Trophy,
  Shield,
  Award,
  Flame,
  Sparkles,
  TableProperties,
  TrendingUp,
} from 'lucide-react'
import { TournamentMatch, TournamentStandings } from '../../domain/entities/Tournament'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { StandingsEvolutionChart } from './StandingsEvolutionChart'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import { createStandingsTour } from '../../../../shared/onboarding/standingsTour'

interface StandingsTableProps {
  standings: TournamentStandings | null
  isLoading: boolean
  onRefresh: () => void
  playoffTeamsCount?: number
  hasPlayoffs?: boolean
  matches?: TournamentMatch[]
  pointsPerWin?: number
  pointsPerDraw?: number
  pointsPerLoss?: number
  pointsPerPenaltyWin?: number
}

export const StandingsTable: React.FC<StandingsTableProps> = ({
  standings,
  isLoading,
  playoffTeamsCount: propPlayoffTeamsCount,
  hasPlayoffs: propHasPlayoffs,
  matches = [],
  pointsPerWin,
  pointsPerDraw,
  pointsPerLoss,
  pointsPerPenaltyWin,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table')
  const { isLoaded: isOnboardingLoaded, startTour } = useOnboarding()
  const rows = standings?.standings || []

  useEffect(() => {
    if (!isOnboardingLoaded || isLoading || rows.length === 0) return
    const timer = window.setTimeout(() => {
      startTour(
        createStandingsTour({
          onSwitchToChart: () => setViewMode('chart'),
          onSwitchToTable: () => setViewMode('table'),
        })
      )
    }, 450)
    return () => window.clearTimeout(timer)
  }, [isOnboardingLoaded, isLoading, rows.length, startTour])
  useEffect(() => {
    const handleReplay = () => {
      setViewMode('table')
      window.setTimeout(() => {
        startTour(
          createStandingsTour({
            onSwitchToChart: () => setViewMode('chart'),
            onSwitchToTable: () => setViewMode('table'),
          }),
          { force: true }
        )
      }, 60)
    }

    window.addEventListener('lm-replay-standings-tour', handleReplay)
    return () => window.removeEventListener('lm-replay-standings-tour', handleReplay)
  }, [startTour])

  if (isLoading && !standings) {
    return (
      <div className="p-5 space-y-3 rounded-2xl bg-[#0F1722] border border-[#1E2E42]">
        <div className="flex items-center justify-between pb-2 border-b border-[#1A283A]">
          <div className="h-3 w-36 skeleton-shimmer rounded-md" />
          <div className="h-3 w-20 skeleton-shimmer rounded-md" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="grid grid-cols-12 items-center gap-3 py-2">
            <div className="col-span-1 h-5 w-5 skeleton-shimmer rounded-md" />
            <div className="col-span-5 flex items-center gap-2.5">
              <div className="h-7 w-7 skeleton-shimmer rounded-full shrink-0" />
              <div className="h-3.5 w-2/3 skeleton-shimmer rounded-md" />
            </div>
            <div className="col-span-2 h-3 skeleton-shimmer rounded-md" />
            <div className="col-span-2 h-3 skeleton-shimmer rounded-md" />
            <div className="col-span-2 h-4 w-8 ml-auto skeleton-shimmer rounded-md" />
          </div>
        ))}
      </div>
    )
  }

  const hasPlayoffs = standings?.tournament?.hasPlayoffs ?? propHasPlayoffs ?? false
  const playoffCount = standings?.tournament?.playoffTeamsCount ?? propPlayoffTeamsCount ?? 0

  // Estadísticas destacadas
  const leader = rows[0]
  const topAttack = [...rows].sort((a, b) => b.goalsFor - a.goalsFor)[0]
  const topDefense = [...rows].filter((r) => r.played > 0).sort((a, b) => a.goalsAgainst - b.goalsAgainst)[0]

  return (
    <div className="space-y-4 animate-fadeIn">
      <div data-tour="standings-overview" className="space-y-4">
        {/* Top Controls & Mini KPI Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#121E2C] border border-[#1E2E42]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00E599] to-[#059669] text-[#051911] flex items-center justify-center font-bold text-sm shadow-md shadow-[#00E599]/20">
            <Trophy className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-tight flex items-center gap-2">
              Tabla General de Posiciones Oficial
              <Sparkles className="w-3.5 h-3.5 text-[#00E599]" />
            </h3>
            <p className="text-[11px] text-gray-400">
              {standings?.totalTeams || rows.length} Equipos Participantes · Criterio oficial de desempate
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasPlayoffs && playoffCount > 0 && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#00E599]/10 border border-[#00E599]/30 text-[11px] font-bold text-[#00E599]">
              <span className="w-2 h-2 rounded-full bg-[#00E599] animate-pulse" />
              Top {playoffCount} clasifica a Liguilla
            </div>
          )}

          <div data-tour="standings-view-toggle" className="inline-flex items-center p-0.5 rounded-xl bg-[#0A111A] border border-[#1E2E42]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                viewMode === 'table'
                  ? 'bg-[#162536] text-[#00E599] border border-[#00E599]/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <TableProperties className="w-3.5 h-3.5" />
              <span>Tabla</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('chart')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                viewMode === 'chart'
                  ? 'bg-[#162536] text-[#38BDF8] border border-[#38BDF8]/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Evolución</span>
            </button>
          </div>
        </div>
      </div>

      {/* Featured Highlights (Líder, Mejor Ataque, Mejor Defensa) */}
      {rows.length > 0 && (
        <div data-tour="standings-highlights" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {leader && (
            <div className="relative overflow-hidden p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#121C2A] via-[#0C1420] to-[#080E16] border border-[#1A2A3E] hover:border-amber-500/50 transition-all duration-300 ease-out shadow-xl group">
              <div className="absolute top-0 left-5 right-5 h-[2px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent opacity-30 group-hover:opacity-100 transition-opacity duration-300" />
              <TeamLogo
                teamId={leader.teamId}
                name={leader.teamName}
                logoUrl={leader.teamLogo}
                logoVariants={leader.teamLogoVariants}
                variant="watermark"
                size="2xl"
                className="absolute -right-8 -bottom-8 w-40 h-40 sm:w-44 sm:h-44 opacity-[0.08] pointer-events-none"
              />

              <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase font-extrabold text-amber-300 tracking-widest">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  Líder General
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">
                  #1
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative overflow-hidden rounded-xl shrink-0">
                    <TeamLogo
                      teamId={leader.teamId}
                      logoUrl={leader.teamLogo}
                      logoVariants={leader.teamLogoVariants}
                      size="lg"
                      name={leader.teamName}
                      className="group-hover:scale-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-none group-hover:transition-transform group-hover:duration-700 group-hover:ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-extrabold text-white truncate tracking-tight">
                      {leader.teamName}
                    </p>
                    <p className="text-[11px] font-mono text-gray-400">
                      {leader.goalDifference >= 0 ? `+${leader.goalDifference}` : leader.goalDifference} DG · {leader.played} JJ
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-black font-mono text-amber-400 leading-none block">
                    {leader.points}
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase text-amber-300/80 tracking-wider">
                    PTS
                  </span>
                </div>
              </div>
            </div>
          )}

          {topAttack && (
            <div className="relative overflow-hidden p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#121C2A] via-[#0C1420] to-[#080E16] border border-[#1A2A3E] hover:border-rose-500/50 transition-all duration-300 ease-out shadow-xl group">
              <div className="absolute top-0 left-5 right-5 h-[2px] bg-gradient-to-r from-transparent via-rose-400/80 to-transparent opacity-30 group-hover:opacity-100 transition-opacity duration-300" />
              <TeamLogo
                teamId={topAttack.teamId}
                name={topAttack.teamName}
                logoUrl={topAttack.teamLogo}
                logoVariants={topAttack.teamLogoVariants}
                variant="watermark"
                size="2xl"
                className="absolute -right-8 -bottom-8 w-40 h-40 sm:w-44 sm:h-44 opacity-[0.08] pointer-events-none"
              />

              <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase font-extrabold text-rose-300 tracking-widest">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  Mejor Ofensiva
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold">
                  ATAQUE
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative overflow-hidden rounded-xl shrink-0">
                    <TeamLogo
                      teamId={topAttack.teamId}
                      logoUrl={topAttack.teamLogo}
                      logoVariants={topAttack.teamLogoVariants}
                      size="lg"
                      name={topAttack.teamName}
                      className="group-hover:scale-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-none group-hover:transition-transform group-hover:duration-700 group-hover:ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-extrabold text-white truncate tracking-tight">
                      {topAttack.teamName}
                    </p>
                    <p className="text-[11px] font-mono text-gray-400">
                      {topAttack.played > 0 ? (topAttack.goalsFor / topAttack.played).toFixed(1) : '0.0'} goles / partido
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-black font-mono text-rose-400 leading-none block">
                    {topAttack.goalsFor}
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase text-rose-300/80 tracking-wider">
                    GOLES
                  </span>
                </div>
              </div>
            </div>
          )}

          {topDefense && (
            <div className="relative overflow-hidden p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#121C2A] via-[#0C1420] to-[#080E16] border border-[#1A2A3E] hover:border-[#38BDF8]/50 transition-all duration-300 ease-out shadow-xl group">
              <div className="absolute top-0 left-5 right-5 h-[2px] bg-gradient-to-r from-transparent via-[#38BDF8]/80 to-transparent opacity-30 group-hover:opacity-100 transition-opacity duration-300" />
              <TeamLogo
                teamId={topDefense.teamId}
                name={topDefense.teamName}
                logoUrl={topDefense.teamLogo}
                logoVariants={topDefense.teamLogoVariants}
                variant="watermark"
                size="2xl"
                className="absolute -right-8 -bottom-8 w-40 h-40 sm:w-44 sm:h-44 opacity-[0.08] pointer-events-none"
              />

              <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase font-extrabold text-[#38BDF8] tracking-widest">
                  <Shield className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Mejor Defensiva
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[#38BDF8] font-bold">
                  MURALLA
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative overflow-hidden rounded-xl shrink-0">
                    <TeamLogo
                      teamId={topDefense.teamId}
                      logoUrl={topDefense.teamLogo}
                      logoVariants={topDefense.teamLogoVariants}
                      size="lg"
                      name={topDefense.teamName}
                      className="group-hover:scale-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-none group-hover:transition-transform group-hover:duration-700 group-hover:ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-extrabold text-white truncate tracking-tight">
                      {topDefense.teamName}
                    </p>
                    <p className="text-[11px] font-mono text-gray-400">
                      {topDefense.played > 0 ? (topDefense.goalsAgainst / topDefense.played).toFixed(1) : '0.0'} en contra / PJ
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-black font-mono text-[#38BDF8] leading-none block">
                    {topDefense.goalsAgainst}
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase text-[#38BDF8]/80 tracking-wider">
                    RECIBIDOS
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Table Container o Gráfica de Evolución */}
      </div>
      {viewMode === 'chart' ? (
        <div data-tour="standings-evolution-chart">
          <StandingsEvolutionChart
            matches={matches}
            pointsPerWin={pointsPerWin}
            pointsPerDraw={pointsPerDraw}
            pointsPerLoss={pointsPerLoss}
            pointsPerPenaltyWin={pointsPerPenaltyWin}
          />
        </div>
      ) : rows.length === 0 ? (
        <div className="p-8 text-center space-y-2 rounded-2xl bg-[#0F1722] border border-[#1E2E42]">
          <Shield className="w-6 h-6 text-gray-500 mx-auto" />
          <p className="text-xs text-gray-300 font-semibold">
            Aún no hay datos para calcular la tabla de posiciones.
          </p>
          <p className="text-[11px] text-gray-400">
            Registra los marcadores de las jornadas para actualizar automáticamente la tabla.
          </p>
        </div>
      ) : (
        <div data-tour="standings-table" className="overflow-x-auto rounded-2xl border border-[#1B293A] bg-[#0A111A] shadow-xl scrollbar-thin">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#101C2B] text-gray-400 border-b border-[#1B293A] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-3 text-center w-12">Pos</th>
                <th className="py-3 px-4">Equipo</th>
                <th className="py-3 px-2.5 text-center" title="Juegos Jugados">
                  JJ
                </th>
                <th className="py-3 px-2.5 text-center text-emerald-400" title="Juegos Ganados">
                  JG
                </th>
                <th className="py-3 px-2.5 text-center text-amber-400" title="Juegos Empatados">
                  JE
                </th>
                <th className="py-3 px-2.5 text-center text-rose-400" title="Juegos Perdidos">
                  JP
                </th>
                <th className="py-3 px-2.5 text-center" title="Goles a Favor">
                  GF
                </th>
                <th className="py-3 px-2.5 text-center" title="Goles en Contra">
                  GC
                </th>
                <th className="py-3 px-3.5 text-center text-white font-extrabold bg-[#132337]" title="Puntos Totales">
                  PTS
                </th>
                <th className="py-3 px-2.5 text-center" title="Diferencia de Goles">
                  DIF
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#142232]">
              {rows.map((row) => {
                const isQualified = row.isQualifiedForPlayoffs
                const isLeader = row.position === 1

                return (
                  <tr
                    key={row.teamId}
                    className={`transition-colors hover:bg-[#132132]/60 ${
                      isQualified
                        ? 'bg-[#00E599]/[0.03]'
                        : ''
                    }`}
                  >
                    {/* Posición */}
                    <td className="py-3 px-3 text-center font-mono font-bold">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs ${
                          isLeader
                            ? 'bg-amber-500/20 text-amber-300 font-extrabold border border-amber-500/40'
                            : isQualified
                              ? 'bg-[#00E599]/15 text-[#00E599] font-bold border border-[#00E599]/30'
                              : 'text-gray-400'
                        }`}
                      >
                        {row.position}°
                      </span>
                    </td>

                    {/* Equipo */}
                    <td className="py-3 px-4 font-bold text-white">
                      <div className="flex items-center gap-2.5 min-w-[140px]">
                        <TeamLogo
                          teamId={row.teamId}
                          logoUrl={row.teamLogo}
                          logoVariants={row.teamLogoVariants}
                          size="sm"
                          name={row.teamName}
                        />
                        <span className="truncate" title={row.teamName}>
                          {row.teamName}
                        </span>
                      </div>
                    </td>

                    {/* PJ */}
                    <td className="py-3 px-2.5 text-center font-mono text-gray-300 font-medium">
                      {row.played}
                    </td>

                    {/* PG */}
                    <td className="py-3 px-2.5 text-center font-mono font-bold text-emerald-400">
                      {row.won}
                    </td>

                    {/* PE */}
                    <td className="py-3 px-2.5 text-center font-mono font-bold text-amber-400">
                      {row.drawn}
                    </td>

                    {/* PP */}
                    <td className="py-3 px-2.5 text-center font-mono font-bold text-rose-400">
                      {row.lost}
                    </td>

                    {/* GF */}
                    <td className="py-3 px-2.5 text-center font-mono text-gray-300">
                      {row.goalsFor}
                    </td>

                    {/* GC */}
                    <td className="py-3 px-2.5 text-center font-mono text-gray-400">
                      {row.goalsAgainst}
                    </td>

                    {/* PTS */}
                    <td className="py-3 px-3.5 text-center font-mono font-black text-sm text-[#00E599] bg-[#122338]/50">
                      {row.points}
                    </td>

                    {/* DIF */}
                    <td
                      className={`py-3 px-2.5 text-center font-mono font-bold ${
                        row.goalDifference > 0
                          ? 'text-[#00E599]'
                          : row.goalDifference < 0
                            ? 'text-rose-400'
                            : 'text-gray-400'
                      }`}
                    >
                      {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
