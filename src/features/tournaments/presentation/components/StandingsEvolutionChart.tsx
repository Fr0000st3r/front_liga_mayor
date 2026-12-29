import React, { useEffect, useMemo, useRef, useState } from 'react'
import Chart from 'react-apexcharts'
import { ApexOptions } from 'apexcharts'
import { TrendingUp, RotateCw, X } from 'lucide-react'
import { TournamentMatch } from '../../domain/entities/Tournament'
import { TeamLogoVariants } from '../../../teams/domain/entities/Team'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'

interface StandingsEvolutionChartProps {
  matches: TournamentMatch[]
  pointsPerWin?: number
  pointsPerDraw?: number
  pointsPerLoss?: number
  pointsPerPenaltyWin?: number
}

interface TeamPoint {
  round: number
  position: number
  points: number
  goalDifference: number
}

interface TeamSeries {
  teamId: number
  teamName: string
  logoUrl?: string | null
  logoVariants?: TeamLogoVariants | null
  color: string
  history: TeamPoint[]
}

const TEAM_COLORS = [
  '#c7ff00', // Lime
  '#00E599', // Emerald
  '#38BDF8', // Sky
  '#F59E0B', // Amber
  '#F43F5E', // Rose
  '#A855F7', // Purple
  '#2DD4BF', // Teal
  '#FB923C', // Orange
  '#818CF8', // Indigo
  '#EC4899', // Pink
  '#22C55E', // Green
  '#EAB308', // Yellow
  '#06B6D4', // Cyan
  '#E11D48', // Crimson
]

export const StandingsEvolutionChart: React.FC<StandingsEvolutionChartProps> = ({
  matches,
  pointsPerWin = 3,
  pointsPerDraw = 1,
  pointsPerLoss = 0,
  pointsPerPenaltyWin = 0,
}) => {
  const [activeTeamId, setActiveTeamId] = useState<number | null>(null)
  const [hasBeenVisible, setHasBeenVisible] = useState(false)
  const [replayKey, setReplayKey] = useState(0)
  const [isPortraitMobile, setIsPortraitMobile] = useState(false)
  const [dismissRotateHint, setDismissRotateHint] = useState(false)
  const chartContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(max-width: 767px) and (orientation: portrait)')
    const update = () => setIsPortraitMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const el = chartContainerRef.current
    if (!el || hasBeenVisible) return

    if (typeof IntersectionObserver === 'undefined') {
      setHasBeenVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasBeenVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [hasBeenVisible, matches.length])

  useEffect(() => {
    const handleTourHighlight = (event: Event) => {
      const target = (event as CustomEvent<HTMLElement>).detail
      const el = chartContainerRef.current
      if (!target || !el) return
      if (target === el || target.contains(el) || el.contains(target)) {
        setHasBeenVisible(true)
        setReplayKey((prev) => prev + 1)
      }
    }

    window.addEventListener('lm-tour-step-highlighted', handleTourHighlight)
    return () => window.removeEventListener('lm-tour-step-highlighted', handleTourHighlight)
  }, [])

  const { rounds, series, totalTeams } = useMemo(() => {
    const finished = matches.filter((m) => m.status === 'finished')
    if (finished.length === 0) {
      return { rounds: [] as number[], series: [] as TeamSeries[], totalTeams: 0 }
    }

    const roundSet = Array.from(new Set(finished.map((m) => m.round))).sort((a, b) => a - b)

    const teamMap = new Map<
      number,
      {
        teamId: number
        teamName: string
        logoUrl?: string | null
        logoVariants?: TeamLogoVariants | null
        points: number
        goalsFor: number
        goalsAgainst: number
      }
    >()

    for (const m of finished) {
      if (!teamMap.has(m.teamLocalId)) {
        teamMap.set(m.teamLocalId, {
          teamId: m.teamLocalId,
          teamName: m.localTeam?.name || `Equipo #${m.teamLocalId}`,
          logoUrl: m.localTeam?.logoUrl ?? null,
          logoVariants: m.localTeam?.logoVariants ?? null,
          points: 0,
          goalsFor: 0,
          goalsAgainst: 0,
        })
      }
      if (!teamMap.has(m.teamVisitorId)) {
        teamMap.set(m.teamVisitorId, {
          teamId: m.teamVisitorId,
          teamName: m.visitorTeam?.name || `Equipo #${m.teamVisitorId}`,
          logoUrl: m.visitorTeam?.logoUrl ?? null,
          logoVariants: m.visitorTeam?.logoVariants ?? null,
          points: 0,
          goalsFor: 0,
          goalsAgainst: 0,
        })
      }
    }

    const historyByTeam = new Map<number, TeamPoint[]>()
    for (const id of teamMap.keys()) {
      historyByTeam.set(id, [])
    }

    for (const round of roundSet) {
      const roundMatches = finished.filter((m) => m.round === round)
      for (const m of roundMatches) {
        const local = teamMap.get(m.teamLocalId)!
        const visitor = teamMap.get(m.teamVisitorId)!
        const ls = m.localScore ?? 0
        const vs = m.visitorScore ?? 0

        local.goalsFor += ls
        local.goalsAgainst += vs
        visitor.goalsFor += vs
        visitor.goalsAgainst += ls

        if (ls > vs) {
          local.points += pointsPerWin
          visitor.points += pointsPerLoss
        } else if (ls < vs) {
          visitor.points += pointsPerWin
          local.points += pointsPerLoss
        } else {
          local.points += pointsPerDraw
          visitor.points += pointsPerDraw
          if (pointsPerPenaltyWin > 0 && m.penaltyWinnerTeamId) {
            if (m.penaltyWinnerTeamId === m.teamLocalId) {
              local.points += pointsPerPenaltyWin
            } else if (m.penaltyWinnerTeamId === m.teamVisitorId) {
              visitor.points += pointsPerPenaltyWin
            }
          }
        }
      }

      const ranked = Array.from(teamMap.values()).sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points
        const dgA = a.goalsFor - a.goalsAgainst
        const dgB = b.goalsFor - b.goalsAgainst
        if (dgB !== dgA) return dgB - dgA
        if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor
        return a.teamName.localeCompare(b.teamName)
      })

      ranked.forEach((team, idx) => {
        historyByTeam.get(team.teamId)!.push({
          round,
          position: idx + 1,
          points: team.points,
          goalDifference: team.goalsFor - team.goalsAgainst,
        })
      })
    }

    const lastRound = roundSet[roundSet.length - 1]
    const builtSeries: TeamSeries[] = Array.from(teamMap.values())
      .map((team) => ({
        teamId: team.teamId,
        teamName: team.teamName,
        logoUrl: team.logoUrl,
        logoVariants: team.logoVariants,
        color: '#00E599',
        history: historyByTeam.get(team.teamId) || [],
      }))
      .sort((a, b) => {
        const posA = a.history.find((h) => h.round === lastRound)?.position ?? 999
        const posB = b.history.find((h) => h.round === lastRound)?.position ?? 999
        return posA - posB
      })
      .map((item, idx) => ({
        ...item,
        color: TEAM_COLORS[idx % TEAM_COLORS.length],
      }))

    return {
      rounds: roundSet,
      series: builtSeries,
      totalTeams: teamMap.size,
    }
  }, [matches, pointsPerWin, pointsPerDraw, pointsPerLoss, pointsPerPenaltyWin])

  if (rounds.length === 0 || series.length === 0) {
    return (
      <div className="p-8 text-center space-y-2 rounded-2xl bg-[#0F1722] border border-[#1E2E42]">
        <TrendingUp className="w-6 h-6 text-gray-500 mx-auto" />
        <p className="text-xs text-gray-300 font-semibold">
          Aún no hay fechas finalizadas para graficar la evolución de posiciones.
        </p>
        <p className="text-[11px] text-gray-400">
          Registra los marcadores de al menos una fecha para ver cómo se mueven los equipos.
        </p>
      </div>
    )
  }

  // Todos los equipos parten desde 0 en J0 (abajo) y en J1 toman su lugar
  const categories = ['J0', ...rounds.map((r) => `J${r}`)]

  const apexSeries = series.map((team) => ({
    name: team.teamName,
    data: [
      0,
      ...rounds.map((r) => team.history.find((h) => h.round === r)?.position ?? null),
    ],
  }))

  const colors = series.map((team) => {
    const isHighlighted = activeTeamId === null || activeTeamId === team.teamId
    return isHighlighted ? team.color : `${team.color}26`
  })

  const strokeWidths = series.map((team) => (activeTeamId === team.teamId ? 3.5 : 2.3))

  const options: ApexOptions = {
    chart: {
      type: 'line',
      background: 'transparent',
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
      animations: {
        enabled: true,
        easing: 'linear',
        speed: 1900,
        animateGradually: {
          enabled: true,
          delay: 220,
        },
        dynamicAnimation: {
          enabled: true,
          speed: 500,
        },
      },
    },
    theme: {
      mode: 'dark',
    },
    colors,
    dataLabels: {
      enabled: true,
      formatter: (val) => {
        const num = Number(val)
        if (!num || num === 0) return ''
        return `${num}°`
      },
      offsetY: -6,
      style: {
        fontSize: '10px',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        fontWeight: 700,
      },
      background: {
        enabled: true,
        foreColor: '#0A111A',
        borderRadius: 4,
        padding: 3,
        opacity: 0.9,
        borderWidth: 0,
      },
    },
    stroke: {
      curve: 'straight',
      width: strokeWidths,
    },
    markers: {
      size: 4,
      strokeColors: '#0A111A',
      strokeWidth: 1.5,
      hover: {
        size: 6,
      },
    },
    grid: {
      borderColor: '#182638',
      strokeDashArray: 3,
      xaxis: {
        lines: {
          show: true,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    xaxis: {
      categories,
      axisBorder: {
        color: '#1E2E42',
      },
      axisTicks: {
        color: '#1E2E42',
      },
      labels: {
        style: {
          colors: '#94A3B8',
          fontSize: '11px',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontWeight: 600,
        },
      },
    },
    yaxis: {
      reversed: false,
      min: 0,
      max: totalTeams,
      tickAmount: totalTeams,
      labels: {
        style: {
          colors: '#64748B',
          fontSize: '11px',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontWeight: 600,
        },
        formatter: (val) => {
          const rounded = Math.round(val)
          return rounded === 0 ? '0' : `${rounded}°`
        },
      },
    },
    legend: {
      show: false,
    },
    tooltip: {
      theme: 'dark',
      shared: false,
      intersect: true,
      x: {
        formatter: (_val, opts) => {
          const idx = opts?.dataPointIndex ?? 0
          return idx === 0 ? 'Inicio del torneo (J0)' : `Fecha ${rounds[idx - 1]}`
        },
      },
      y: {
        formatter: (_val, opts) => {
          const sIdx = opts?.seriesIndex ?? 0
          const dIdx = opts?.dataPointIndex ?? 0
          const team = series[sIdx]
          if (!team) return ''
          if (dIdx === 0) return 'Inicio'
          const round = rounds[dIdx - 1]
          const point = team.history.find((h) => h.round === round)
          if (!point) return ''
          const dg = point.goalDifference >= 0 ? `+${point.goalDifference}` : `${point.goalDifference}`
          return `${point.position}° (${point.points} pts · ${dg} DG)`
        },
      },
    },
  }

  return (
    <div className="rounded-2xl border border-[#1B293A] bg-[#0A111A] p-4 sm:p-5 space-y-4 shadow-xl">
      <div>
        <h4 className="text-xs font-bold text-white uppercase tracking-wider">
          Evolución de Posiciones por Fecha
        </h4>
        <p className="text-[11px] text-gray-400">
          Todos los equipos parten desde J0 y toman su posición desde la Fecha 1. Haz clic en un club para resaltar su trayectoria.
        </p>
      </div>

      {isPortraitMobile && !dismissRotateHint && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-[#c7ff00]/30 bg-[#c7ff00]/10 px-3.5 py-2.5 text-left">
          <div className="flex items-start gap-2.5 min-w-0">
            <RotateCw className="w-4 h-4 text-[#c7ff00] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white leading-tight">
                Gira tu teléfono para ver mejor la evolución
              </p>
              <p className="text-[11px] text-gray-300 mt-0.5">
                En horizontal se aprecian mejor las fechas y trayectorias. Si prefieres, puedes verla aquí en vertical.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDismissRotateHint(true)}
            aria-label="Ocultar sugerencia"
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div ref={chartContainerRef} className="w-full min-h-[340px]">
        {hasBeenVisible ? (
          <Chart
            key={`${rounds.join('-')}-${replayKey}`}
            options={options}
            series={apexSeries}
            type="line"
            height={340}
          />
        ) : (
          <div className="w-full h-[340px]" aria-hidden="true" />
        )}
      </div>

      {/* Leyenda interactiva de equipos */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#162333]">
        {series.map((team) => {
          const isSelected = activeTeamId === team.teamId
          return (
            <button
              key={team.teamId}
              type="button"
              onClick={() => setActiveTeamId((prev) => (prev === team.teamId ? null : team.teamId))}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-all ${
                isSelected
                  ? 'bg-[#162536] text-white border-[#38BDF8]/60 shadow-sm'
                  : activeTeamId === null
                    ? 'bg-[#0F1722] text-gray-300 border-[#1E2E42] hover:border-[#2C445E]'
                    : 'bg-[#0B121B] text-gray-500 border-[#162232] opacity-60 hover:opacity-100'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: team.color }}
              />
              <TeamLogo
                teamId={team.teamId}
                logoUrl={team.logoUrl}
                logoVariants={team.logoVariants}
                size="xs"
                name={team.teamName}
              />
              <span className="truncate max-w-[120px]">{team.teamName}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
