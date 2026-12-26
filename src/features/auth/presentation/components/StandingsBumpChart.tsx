import React, { useEffect, useMemo, useRef, useState } from 'react'
import { TrendingDown, TrendingUp, Minus, Trophy } from 'lucide-react'

interface TeamMeta {
  id: string
  code: string
  name: string
  color: string
}

interface TeamVariantData {
  points: number[]
  gd: number[]
  ranks: number[]
}

interface TeamSeries extends TeamMeta, TeamVariantData {}

const ROUNDS = ['Jornada 1', 'Jornada 2', 'Jornada 3', 'Jornada 4']

const TEAM_META: TeamMeta[] = [
  { id: 'niu', code: 'NIU', name: 'Niupi FC', color: '#00E599' },
  { id: 'ldb', code: 'LDB', name: 'Los del Barrio', color: '#38BDF8' },
  { id: 'chv', code: 'CHV', name: 'Chavorrucos FC', color: '#F59E0B' },
  { id: 'tac', code: 'TAC', name: 'Tacos FC', color: '#A78BFA' },
  { id: 'rbn', code: 'RBN', name: 'Real Bañil', color: '#FB7185' },
]

// 4 realistic tournament variants (0, 1, 3 pts per round + DG tiebreaker), each crowning a different champion
const VARIANTS: Array<Record<string, TeamVariantData>> = [
  // Variante 1: Remontada de Niupi FC (5° → 1°)
  {
    niu: { points: [0, 3, 6, 9], gd: [-2, -1, 1, 4], ranks: [5, 4, 2, 1] },
    ldb: { points: [3, 3, 6, 7], gd: [2, 0, 2, 2], ranks: [1, 3, 1, 2] },
    chv: { points: [1, 4, 5, 6], gd: [0, 2, 2, 2], ranks: [3, 1, 3, 3] },
    tac: { points: [0, 0, 1, 4], gd: [-1, -2, -2, 1], ranks: [4, 5, 5, 4] },
    rbn: { points: [3, 4, 4, 4], gd: [1, 1, -1, -3], ranks: [2, 2, 4, 5] },
  },
  // Variante 2: Cierre de Tacos FC (4° → 1°)
  {
    niu: { points: [3, 6, 7, 8], gd: [1, 3, 3, 3], ranks: [2, 1, 1, 2] },
    ldb: { points: [1, 1, 4, 7], gd: [0, -2, 0, 2], ranks: [3, 5, 4, 3] },
    chv: { points: [3, 4, 5, 6], gd: [3, 3, 3, 3], ranks: [1, 2, 3, 4] },
    tac: { points: [0, 3, 6, 9], gd: [-1, 1, 3, 5], ranks: [4, 3, 2, 1] },
    rbn: { points: [0, 3, 3, 3], gd: [-3, -1, -3, -5], ranks: [5, 4, 5, 5] },
  },
  // Variante 3: Milagro de Real Bañil (5° → 1°)
  {
    niu: { points: [1, 1, 4, 7], gd: [0, -2, 0, 1], ranks: [3, 5, 4, 3] },
    ldb: { points: [3, 6, 6, 7], gd: [1, 3, 2, 2], ranks: [2, 1, 1, 2] },
    chv: { points: [0, 3, 4, 5], gd: [-1, 1, 1, 1], ranks: [4, 2, 3, 5] },
    tac: { points: [3, 3, 3, 6], gd: [2, -1, -3, -1], ranks: [1, 4, 5, 4] },
    rbn: { points: [0, 3, 6, 9], gd: [-2, 0, 1, 4], ranks: [5, 3, 2, 1] },
  },
  // Variante 4: Experiencia de Chavorrucos FC (2° → 4° → 2° → 1°)
  {
    niu: { points: [1, 4, 5, 8], gd: [0, 2, 2, 4], ranks: [3, 2, 4, 2] },
    ldb: { points: [0, 3, 6, 7], gd: [-1, 1, 1, 1], ranks: [4, 3, 3, 3] },
    chv: { points: [3, 3, 6, 9], gd: [1, -1, 2, 4], ranks: [2, 4, 2, 1] },
    tac: { points: [0, 0, 3, 4], gd: [-2, -4, -2, -2], ranks: [5, 5, 5, 5] },
    rbn: { points: [3, 6, 6, 6], gd: [2, 4, 3, 1], ranks: [1, 1, 1, 4] },
  },
]

function getTeamsForVariant(variantIdx: number): TeamSeries[] {
  const data = VARIANTS[variantIdx % VARIANTS.length]
  return TEAM_META.map((meta) => ({
    ...meta,
    ...data[meta.id],
  }))
}

// SVG chart geometry (paired with w-[172px] standings column; side padding fits "Jornada #" labels)
const SVG_W = 274
const SVG_H = 195
const PAD_LEFT = 34
const PAD_RIGHT = 32
const PAD_TOP = 19.5
const PAD_BOTTOM = 19.5
const PLOT_W = SVG_W - PAD_LEFT - PAD_RIGHT
const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM
const LAST_IDX = ROUNDS.length - 1
const ROW_H = 39

const getX = (idx: number) => PAD_LEFT + (idx / LAST_IDX) * PLOT_W
const getY = (rank: number) => PAD_TOP + ((rank - 1) / 4) * PLOT_H

function buildPath(ranks: number[]): string {
  let d = `M ${getX(0)} ${getY(ranks[0])}`
  for (let i = 1; i < ranks.length; i++) {
    d += ` L ${getX(i)} ${getY(ranks[i])}`
  }
  return d
}

// Linear interpolation along the straight segment matching progress in [0, LAST_IDX]
function samplePoint(ranks: number[], progress: number): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(LAST_IDX, progress))
  const seg = Math.min(LAST_IDX - 1, Math.floor(clamped))
  const u = clamped - seg

  const x0 = getX(seg)
  const y0 = getY(ranks[seg])
  const x1 = getX(seg + 1)
  const y1 = getY(ranks[seg + 1])

  return {
    x: x0 + u * (x1 - x0),
    y: y0 + u * (y1 - y0),
  }
}

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2

// Timing constants (ms) — deliberate pace: glide → brief pause → reveal deltas → advance
const INITIAL_HOLD_MS = 950
const STEP_MOVE_MS = 1650
const STEP_SETTLE_MS = 280
const STEP_REVEAL_MS = 1550
const STEP_TOTAL_MS = STEP_MOVE_MS + STEP_SETTLE_MS + STEP_REVEAL_MS
const FINAL_DELTAS_MS = 1150
const CHAMPION_HOLD_MS = 4000
const LOOP_DURATION_MS =
  INITIAL_HOLD_MS +
  (LAST_IDX - 1) * STEP_TOTAL_MS +
  STEP_MOVE_MS +
  STEP_SETTLE_MS +
  FINAL_DELTAS_MS +
  CHAMPION_HOLD_MS

interface AnimationState {
  progress: number
  showDeltas: boolean
  isChampionVisible: boolean
}

function computeAnimationState(elapsed: number): AnimationState {
  if (elapsed < INITIAL_HOLD_MS) {
    return { progress: 0, showDeltas: false, isChampionVisible: false }
  }

  let cursor = elapsed - INITIAL_HOLD_MS

  for (let seg = 0; seg < LAST_IDX - 1; seg++) {
    if (cursor < STEP_MOVE_MS) {
      return {
        progress: seg + easeInOutCubic(cursor / STEP_MOVE_MS),
        showDeltas: false,
        isChampionVisible: false,
      }
    }
    cursor -= STEP_MOVE_MS

    if (cursor < STEP_SETTLE_MS) {
      return { progress: seg + 1, showDeltas: false, isChampionVisible: false }
    }
    cursor -= STEP_SETTLE_MS

    if (cursor < STEP_REVEAL_MS) {
      return { progress: seg + 1, showDeltas: true, isChampionVisible: false }
    }
    cursor -= STEP_REVEAL_MS
  }

  // Final segment (J3 → J4): glide → brief pause → show deltas → crown champion
  const finalSeg = LAST_IDX - 1
  if (cursor < STEP_MOVE_MS) {
    return {
      progress: finalSeg + easeInOutCubic(cursor / STEP_MOVE_MS),
      showDeltas: false,
      isChampionVisible: false,
    }
  }
  cursor -= STEP_MOVE_MS

  if (cursor < STEP_SETTLE_MS) {
    return { progress: LAST_IDX, showDeltas: false, isChampionVisible: false }
  }
  cursor -= STEP_SETTLE_MS

  if (cursor < FINAL_DELTAS_MS) {
    return { progress: LAST_IDX, showDeltas: true, isChampionVisible: false }
  }

  return { progress: LAST_IDX, showDeltas: true, isChampionVisible: true }
}

function getElapsedForRound(idx: number): number {
  if (idx <= 0) return 0
  if (idx >= LAST_IDX) return LOOP_DURATION_MS - CHAMPION_HOLD_MS
  return INITIAL_HOLD_MS + (idx - 1) * STEP_TOTAL_MS + STEP_MOVE_MS + STEP_SETTLE_MS
}

export const StandingsBumpChart: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(true)
  const [variantIdx, setVariantIdx] = useState(0)
  const [animState, setAnimState] = useState<AnimationState>({
    progress: 0,
    showDeltas: false,
    isChampionVisible: false,
  })
  const [hoveredTeamId, setHoveredTeamId] = useState<string | null>(null)
  const [isFadingReset, setIsFadingReset] = useState(false)

  const elapsedRef = useRef(0)
  const lastFrameRef = useRef<number | null>(null)
  const resetTimeoutRef = useRef<number | null>(null)
  const isResettingRef = useRef(false)
  const variantIdxRef = useRef(0)

  const teams = useMemo(() => getTeamsForVariant(variantIdx), [variantIdx])
  const paths = useMemo(
    () => teams.map((team) => ({ id: team.id, d: buildPath(team.ranks) })),
    [teams]
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (media.matches) {
        setIsPlaying(false)
        setAnimState({ progress: LAST_IDX, showDeltas: true, isChampionVisible: true })
        elapsedRef.current = LOOP_DURATION_MS - CHAMPION_HOLD_MS
      } else {
        setIsPlaying(true)
      }
    }
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null
      return
    }

    let rafId = 0

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now
      }
      const delta = Math.min(64, now - lastFrameRef.current)
      lastFrameRef.current = now

      if (!isResettingRef.current) {
        elapsedRef.current += delta

        if (elapsedRef.current >= LOOP_DURATION_MS) {
          isResettingRef.current = true
          elapsedRef.current = 0
          setIsFadingReset(true)
          if (resetTimeoutRef.current !== null) {
            window.clearTimeout(resetTimeoutRef.current)
          }
          resetTimeoutRef.current = window.setTimeout(() => {
            const nextVariant = (variantIdxRef.current + 1) % VARIANTS.length
            variantIdxRef.current = nextVariant
            setVariantIdx(nextVariant)
            setAnimState({ progress: 0, showDeltas: false, isChampionVisible: false })
            setIsFadingReset(false)
            isResettingRef.current = false
          }, 260)
        } else {
          const next = computeAnimationState(elapsedRef.current)
          setAnimState((prev) =>
            prev.progress === next.progress &&
            prev.showDeltas === next.showDeltas &&
            prev.isChampionVisible === next.isChampionVisible
              ? prev
              : next
          )
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      if (resetTimeoutRef.current !== null) {
        window.clearTimeout(resetTimeoutRef.current)
      }
      isResettingRef.current = false
    }
  }, [isPlaying])

  const { progress, showDeltas, isChampionVisible } = animState
  const activeRoundIdx = Math.round(progress)
  const isFinalMoment = isChampionVisible
  const clipWidth = Math.max(0, getX(progress) - PAD_LEFT + 2)

  const handleSelectRound = (idx: number) => {
    if (resetTimeoutRef.current !== null) {
      window.clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }
    isResettingRef.current = false
    setIsFadingReset(false)
    elapsedRef.current = getElapsedForRound(idx)
    lastFrameRef.current = null
    setAnimState({
      progress: idx,
      showDeltas: idx > 0,
      isChampionVisible: idx === LAST_IDX,
    })
  }

  return (
    <div
      className="rounded-2xl bg-[#0F1722]/90 border border-[#1F2F42] shadow-2xl overflow-hidden backdrop-blur-sm"
      onMouseLeave={() => setHoveredTeamId(null)}
    >
      {/* Header */}
      <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between border-b border-[#192738]">
        <div>
          <h3 className="text-xs font-semibold text-white leading-tight">
            Posiciones por jornada
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Simulación de intercambios en la tabla
          </p>
        </div>

        <span
          className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md border tabular-nums whitespace-nowrap shrink-0 transition-colors duration-300 ${
            isFinalMoment
              ? 'text-amber-300 bg-amber-400/15 border-amber-400/40 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
              : 'text-[#00E599] bg-[#00E599]/10 border-[#00E599]/25'
          }`}
        >
          {ROUNDS[activeRoundIdx]}
        </span>
      </div>

      {/* Chart + Live Ranking List */}
      <div
        className={`px-3.5 pt-3 pb-2.5 flex items-start gap-2 transition-opacity duration-200 ${
          isFadingReset ? 'opacity-20' : 'opacity-100'
        }`}
      >
        {/* Bump Chart SVG + Round Labels anchored beneath each x position */}
        <div className="flex-1 min-w-0">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label={`Gráfica de posiciones por jornada mostrando ${ROUNDS[activeRoundIdx]}`}
          >
            <defs>
              <clipPath id="login-bump-clip">
                <rect x={PAD_LEFT - 4} y={0} width={clipWidth + 6} height={SVG_H} />
              </clipPath>
            </defs>

            {/* Vertical round guides anchored to Jornada 1..4 */}
            {ROUNDS.map((label, idx) => {
              const x = getX(idx)
              const isCurrent = idx === activeRoundIdx
              return (
                <line
                  key={`guide-${label}`}
                  x1={x}
                  y1={PAD_TOP - 8}
                  x2={x}
                  y2={SVG_H - PAD_BOTTOM + 8}
                  stroke={isCurrent ? (isFinalMoment ? '#FBBF24' : '#00E599') : '#182638'}
                  strokeOpacity={isCurrent ? 0.14 : 0.7}
                  strokeWidth="1"
                />
              )
            })}

            {/* Horizontal rank guide lines & 1°..5° labels */}
            {[1, 2, 3, 4, 5].map((rank) => {
              const y = getY(rank)
              return (
                <g key={rank}>
                  <line
                    x1={PAD_LEFT}
                    y1={y}
                    x2={SVG_W - PAD_RIGHT}
                    y2={y}
                    stroke="#1C2C40"
                    strokeWidth="1"
                    strokeDasharray={rank === 1 ? 'none' : '3 4'}
                  />
                  <text
                    x={4}
                    y={y + 3.5}
                    fill={rank === 1 ? (isFinalMoment ? '#FBBF24' : '#00E599') : '#64748B'}
                    fontSize="10"
                    fontWeight={rank === 1 ? '700' : '500'}
                    fontFamily="Space Grotesk, sans-serif"
                  >
                    {rank}°
                  </text>
                </g>
              )
            })}

            {/* Current round vertical hairline */}
            <line
              x1={getX(progress)}
              y1={PAD_TOP - 8}
              x2={getX(progress)}
              y2={SVG_H - PAD_BOTTOM + 8}
              stroke={isFinalMoment ? '#FBBF24' : '#00E599'}
              strokeOpacity={isFinalMoment ? 0.42 : 0.28}
              strokeWidth="1"
            />

            {/* Faint full preview trajectories */}
            {teams.map((team, idx) => (
              <path
                key={`${team.id}-ghost`}
                d={paths[idx].d}
                fill="none"
                stroke={team.color}
                strokeOpacity={hoveredTeamId === team.id ? 0.25 : 0.08}
                strokeWidth={hoveredTeamId === team.id ? 2 : 1.5}
                strokeLinecap="round"
              />
            ))}

            {/* Animated active trajectories clipped to playhead */}
            <g clipPath="url(#login-bump-clip)">
              {teams.map((team, idx) => {
                const isDimmed = hoveredTeamId !== null && hoveredTeamId !== team.id
                const isHighlighted = hoveredTeamId === team.id
                return (
                  <path
                    key={team.id}
                    d={paths[idx].d}
                    fill="none"
                    stroke={team.color}
                    strokeOpacity={isDimmed ? 0.18 : 0.95}
                    strokeWidth={isHighlighted ? 3.5 : 2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-opacity duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredTeamId(team.id)}
                  />
                )
              })}
            </g>

            {/* Live head dots riding exact linear segment positions */}
            {teams.map((team) => {
              const pos = samplePoint(team.ranks, progress)
              const currentRank = team.ranks[activeRoundIdx]
              const isLeader = currentRank === 1
              const isChampionDot = isLeader && isFinalMoment
              const isDimmed = hoveredTeamId !== null && hoveredTeamId !== team.id
              const isHighlighted = hoveredTeamId === team.id

              return (
                <g
                  key={`${team.id}-dot`}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className="cursor-pointer"
                  opacity={isDimmed ? 0.25 : 1}
                  onMouseEnter={() => setHoveredTeamId(team.id)}
                >
                  {(isLeader || isHighlighted) && (
                    <circle
                      r={isChampionDot ? 10 : isHighlighted ? 9 : 7.5}
                      fill={isChampionDot ? '#FBBF24' : team.color}
                      fillOpacity={isChampionDot ? 0.3 : 0.22}
                    />
                  )}
                  <circle
                    r={isChampionDot ? 5 : isHighlighted ? 4.8 : isLeader ? 4.2 : 3.6}
                    fill={isChampionDot ? '#FBBF24' : team.color}
                    stroke="#0F1722"
                    strokeWidth="1.5"
                  />
                </g>
              )
            })}
          </svg>

          {/* Interactive Round Labels aligned directly beneath their x positions */}
          <div className="relative h-6 mt-1">
            {ROUNDS.map((label, idx) => {
              const isCurrent = idx === activeRoundIdx
              const isPast = idx < activeRoundIdx
              const isChampionTab = isCurrent && isFinalMoment
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleSelectRound(idx)}
                  style={{ left: `${(getX(idx) / SVG_W) * 100}%` }}
                  className={`absolute top-0 -translate-x-1/2 px-1 py-0.5 rounded text-[9px] font-mono leading-tight whitespace-nowrap transition-colors focus:outline-none focus:ring-1 ${
                    isChampionTab
                      ? 'bg-amber-400/20 text-amber-300 font-bold border border-amber-400/40 focus:ring-amber-400/50'
                      : isCurrent
                      ? 'bg-[#00E599]/15 text-[#00E599] font-bold focus:ring-[#00E599]/50'
                      : isPast
                      ? 'text-gray-300 hover:bg-[#162435] focus:ring-[#00E599]/50'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-[#14202F] focus:ring-[#00E599]/50'
                  }`}
                  title={`Ir a ${label}`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Live Reordering Standings Column */}
        <div
          className="relative w-[172px] shrink-0"
          style={{ height: `${teams.length * ROW_H}px` }}
        >
          {teams.map((team) => {
            const rank = team.ranks[activeRoundIdx]
            const prevRank = activeRoundIdx > 0 ? team.ranks[activeRoundIdx - 1] : rank
            const delta = prevRank - rank // positive means moved UP
            const pts = team.points[activeRoundIdx]
            const roundPts = activeRoundIdx > 0 ? pts - team.points[activeRoundIdx - 1] : pts
            const pgLabel = roundPts > 0 ? `+${roundPts}` : '0'
            const isChampion = rank === 1 && isFinalMoment
            const showRowShift = showDeltas && activeRoundIdx > 0 && !isChampion
            const rowMovedUp = showRowShift && delta > 0
            const rowMovedDown = showRowShift && delta < 0
            const isDimmed = hoveredTeamId !== null && hoveredTeamId !== team.id
            const isActive =
              !isChampion &&
              (hoveredTeamId === team.id || (hoveredTeamId === null && rank === 1))

            return (
              <div
                key={team.id}
                title={isChampion ? `${team.name} — Campeón` : `${team.name} (${team.code})`}
                onMouseEnter={() => setHoveredTeamId(team.id)}
                style={{
                  transform: `translateY(${(rank - 1) * ROW_H + 3}px)`,
                  height: `${ROW_H - 6}px`,
                }}
                className={`absolute left-0 right-0 px-2 rounded-lg border flex items-center justify-between gap-1.5 cursor-pointer transition-[transform,opacity,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isChampion
                    ? 'champion-pulse bg-gradient-to-r from-amber-500/25 via-amber-400/20 to-yellow-500/15 border-amber-400/80 shadow-[0_0_22px_rgba(245,158,11,0.32),inset_0_0_12px_rgba(251,191,36,0.16)]'
                    : rowMovedUp
                    ? 'bg-[#00E599]/[0.07] border-[#00E599]/30'
                    : rowMovedDown
                    ? 'bg-rose-500/[0.05] border-rose-500/25'
                    : isActive
                    ? 'bg-[#152436] border-[#2A425E]'
                    : 'bg-[#111A24]/60 border-transparent hover:bg-[#14202F]'
                } ${isDimmed ? 'opacity-35' : 'opacity-100'}`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0 transition-all duration-300"
                    style={{
                      backgroundColor: isChampion ? '#FBBF24' : team.color,
                      boxShadow: isChampion
                        ? '0 0 10px rgba(251, 191, 36, 0.9)'
                        : isActive
                        ? `0 0 8px ${team.color}88`
                        : 'none',
                    }}
                  />
                  <div className="min-w-0 leading-tight">
                    <div
                      className={`text-[11px] font-semibold truncate transition-colors duration-300 ${
                        isChampion ? 'text-amber-100' : 'text-white'
                      }`}
                    >
                      {team.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] tabular-nums">
                      <span className={isChampion ? 'text-amber-200/90' : 'text-gray-400'}>
                        {pts} pts
                      </span>
                      {isChampion ? (
                        <span className="text-amber-300 font-semibold">Campeón</span>
                      ) : (
                        <span className="text-gray-500" title="Puntos ganados en la jornada">
                          PG {pgLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Trophy for champion at final round, otherwise animated position shift badge */}
                <div className="shrink-0 flex items-center">
                  {isChampion ? (
                    <span className="w-5 h-5 rounded-md bg-amber-400/20 border border-amber-400/45 flex items-center justify-center shadow-[0_0_10px_rgba(251,191,36,0.3)] animate-fadeIn">
                      <Trophy className="w-3 h-3 text-amber-300" />
                    </span>
                  ) : (
                    <span
                      title={
                        !showRowShift
                          ? undefined
                          : delta > 0
                          ? 'Subió de posición'
                          : delta < 0
                          ? 'Bajó de posición'
                          : 'Sin cambio'
                      }
                      aria-label={
                        !showRowShift
                          ? undefined
                          : delta > 0
                          ? 'Subió de posición'
                          : delta < 0
                          ? 'Bajó de posición'
                          : 'Sin cambio'
                      }
                      className={`inline-flex items-center justify-center w-5 h-5 rounded transition-all duration-300 ease-out ${
                        !showRowShift
                          ? 'opacity-0 scale-75 translate-x-1 pointer-events-none border border-transparent'
                          : delta > 0
                          ? 'opacity-100 scale-100 translate-x-0 bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599]'
                          : delta < 0
                          ? 'opacity-100 scale-100 translate-x-0 bg-rose-500/15 border border-rose-500/30 text-rose-300'
                          : 'opacity-100 scale-100 translate-x-0 border border-transparent text-gray-500'
                      }`}
                    >
                      {delta > 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : delta < 0 ? (
                        <TrendingDown className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
