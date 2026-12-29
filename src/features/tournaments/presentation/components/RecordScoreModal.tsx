import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  Trophy,
  X,
  Save,
  AlertCircle,
  CheckCircle2,
  Loader2,
  HelpCircle,
} from 'lucide-react'
import { TournamentMatch } from '../../domain/entities/Tournament'
import { Button } from '../../../../shared/ui/Button'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import { FIXTURE_RECORD_SCORE_TOUR } from '../../../../shared/onboarding/fixtureTour'
import { trackActivity } from '../../../../shared/activity/activityTracker'

interface RecordScoreModalProps {
  isOpen: boolean
  onClose: () => void
  match: TournamentMatch | null
  onSaveScore: (
    matchId: number,
    localScore: number,
    visitorScore: number,
    penaltyWinnerTeamId?: number | null
  ) => Promise<boolean>
  isSaving: boolean
  pointsPerWin?: number
  pointsPerDraw?: number
  pointsPerLoss?: number
  pointsPerPenaltyWin?: number
}

export const RecordScoreModal: React.FC<RecordScoreModalProps> = ({
  isOpen,
  onClose,
  match,
  onSaveScore,
  isSaving,
  pointsPerWin = 3,
  pointsPerDraw = 1,
  pointsPerLoss = 0,
  pointsPerPenaltyWin = 0,
}) => {
  const [localScore, setLocalScore] = useState<number>(0)
  const [visitorScore, setVisitorScore] = useState<number>(0)
  const [penaltyWinnerTeamId, setPenaltyWinnerTeamId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const { isLoaded: isOnboardingLoaded, startTour } = useOnboarding()

  useEffect(() => {
    if (!isOpen || !match || !isOnboardingLoaded) return
    const timer = window.setTimeout(() => {
      startTour(FIXTURE_RECORD_SCORE_TOUR)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [isOpen, match, isOnboardingLoaded, startTour])

  useEffect(() => {
    if (match) {
      setLocalScore(match.localScore ?? 0)
      setVisitorScore(match.visitorScore ?? 0)
      setPenaltyWinnerTeamId(match.penaltyWinnerTeamId ?? null)
      setErrorMsg(null)
    }
  }, [match])

  useEffect(() => {
    if (!isOpen || !match) return
    trackActivity('score_modal_opened', {
      section: 'fixture',
      metadata: { match_id: match.id, round: match.round, tournament_id: match.tournamentId },
    })
  }, [isOpen, match?.id])

  if (!isOpen || !match) return null

  const handleAbandon = () => {
    if (isSaving) return
    trackActivity('score_modal_abandoned', {
      section: 'fixture',
      metadata: { match_id: match.id, round: match.round, tournament_id: match.tournamentId },
    })
    onClose()
  }

  const localName = match.localTeam?.name || `Equipo Local #${match.teamLocalId}`
  const visitorName = match.visitorTeam?.name || `Equipo Visitante #${match.teamVisitorId}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (localScore < 0 || visitorScore < 0) {
      setErrorMsg('Los goles no pueden ser números negativos.')
      return
    }

    const isDrawResult = localScore === visitorScore
    const selectedPenaltyWinner =
      isDrawResult && pointsPerPenaltyWin > 0 && !match.isFriendly ? penaltyWinnerTeamId : null

    const success = await onSaveScore(match.id, localScore, visitorScore, selectedPenaltyWinner)
    if (success) {
      onClose()
    }
  }

  const isLocalWinner = localScore > visitorScore
  const isVisitorWinner = visitorScore > localScore
  const isDraw = localScore === visitorScore

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={isSaving ? undefined : handleAbandon}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg bg-[#0F1722] border border-[#1E2E42] rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden z-10 space-y-6 animate-fadeIn">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-12 bg-[#00E599]/15 blur-2xl pointer-events-none rounded-full" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1A2634] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 flex items-center justify-center text-[#00E599] shadow-inner shadow-[#00E599]/20">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Registrar Marcador Final
              </h3>
              <p className="text-xs text-gray-400">
                Fecha {match.round} · Partido #{match.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => startTour(FIXTURE_RECORD_SCORE_TOUR, { force: true })}
              title="Ver guía de Registrar Marcador"
              aria-label="Ver guía de Registrar Marcador"
              className="w-8 h-8 rounded-xl bg-[#14202D] hover:bg-[#1C2C3E] text-gray-400 hover:text-[#c7ff00] flex items-center justify-center transition-colors border border-[#223347]"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleAbandon}
              disabled={isSaving}
              className="w-8 h-8 rounded-xl bg-[#14202D] hover:bg-[#1C2C3E] text-gray-400 hover:text-white flex items-center justify-center transition-colors border border-[#223347]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* Scoreboard Input Section */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div
            data-tour="record-score-inputs"
            className="grid grid-cols-11 items-center gap-2 p-5 rounded-2xl bg-[#0B121C] border border-[#1A2838]"
          >
            {/* Equipo Local */}
            <div className="col-span-5 flex flex-col items-center text-center space-y-3">
              <div
                className={`rounded-3xl transition-all duration-300 ${
                  isVisitorWinner
                    ? 'grayscale opacity-50'
                    : isLocalWinner
                      ? 'ring-2 ring-[#00E599]/50 shadow-[0_0_24px_rgba(0,229,153,0.2)]'
                      : ''
                }`}
              >
                <TeamLogo
                  teamId={match.teamLocalId}
                  logoUrl={match.localTeam?.logoUrl}
                  logoVariants={match.localTeam?.logoVariants}
                  size="2xl"
                  name={localName}
                  className="group-hover:scale-100"
                />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold tracking-wider text-[#38BDF8] uppercase">
                  Local
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1" title={localName}>
                  {localName}
                </h4>
              </div>

              {/* Local Score Input */}
              <div className="flex items-center justify-center">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  value={localScore}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 2)
                    setLocalScore(digits === '' ? 0 : parseInt(digits, 10))
                  }}
                  disabled={isSaving}
                  className="w-16 h-11 text-center mx-auto font-mono font-black text-2xl bg-[#111C28] text-white border border-[#22354A] rounded-xl focus:outline-none focus:border-[#00E599] focus:ring-1 focus:ring-[#00E599]"
                />
              </div>
            </div>

            {/* VS Divider */}
            <div className="col-span-1 flex flex-col items-center justify-center text-center">
              <span className="font-extrabold text-xs text-gray-400 font-mono">VS</span>
            </div>

            {/* Equipo Visitante */}
            <div className="col-span-5 flex flex-col items-center text-center space-y-3">
              <div
                className={`rounded-3xl transition-all duration-300 ${
                  isLocalWinner
                    ? 'grayscale opacity-50'
                    : isVisitorWinner
                      ? 'ring-2 ring-[#00E599]/50 shadow-[0_0_24px_rgba(0,229,153,0.2)]'
                      : ''
                }`}
              >
                <TeamLogo
                  teamId={match.teamVisitorId}
                  logoUrl={match.visitorTeam?.logoUrl}
                  logoVariants={match.visitorTeam?.logoVariants}
                  size="2xl"
                  name={visitorName}
                  className="group-hover:scale-100"
                />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold tracking-wider text-[#00E599] uppercase">
                  Visitante
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1" title={visitorName}>
                  {visitorName}
                </h4>
              </div>

              {/* Visitor Score Input */}
              <div className="flex items-center justify-center">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  value={visitorScore}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 2)
                    setVisitorScore(digits === '' ? 0 : parseInt(digits, 10))
                  }}
                  disabled={isSaving}
                  className="w-16 h-11 text-center mx-auto font-mono font-black text-2xl bg-[#111C28] text-white border border-[#22354A] rounded-xl focus:outline-none focus:border-[#00E599] focus:ring-1 focus:ring-[#00E599]"
                />
              </div>
            </div>
          </div>

          {/* Selector de ganador en tanda de penales cuando hay empate y el torneo otorga puntos extra */}
          {isDraw && pointsPerPenaltyWin > 0 && !match.isFriendly && (
            <div
              data-tour="record-score-penalties"
              className="p-4 rounded-2xl bg-[#0B121C] border border-amber-500/25 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300">
                  Ganador en tanda de penales
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-200">
                  +{pointsPerPenaltyWin} {pointsPerPenaltyWin === 1 ? 'pto extra' : 'pts extra'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setPenaltyWinnerTeamId(match.teamLocalId)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold border transition-colors truncate ${
                    penaltyWinnerTeamId === match.teamLocalId
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                      : 'bg-[#111C28] border-[#22354A] text-gray-300 hover:border-[#35506B]'
                  }`}
                  title={localName}
                >
                  {localName}
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setPenaltyWinnerTeamId(null)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold border transition-colors ${
                    penaltyWinnerTeamId === null
                      ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                      : 'bg-[#111C28] border-[#22354A] text-gray-300 hover:border-[#35506B]'
                  }`}
                >
                  Sin penales
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setPenaltyWinnerTeamId(match.teamVisitorId)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold border transition-colors truncate ${
                    penaltyWinnerTeamId === match.teamVisitorId
                      ? 'bg-[#00E599]/15 border-[#00E599] text-[#00E599]'
                      : 'bg-[#111C28] border-[#22354A] text-gray-300 hover:border-[#35506B]'
                  }`}
                  title={visitorName}
                >
                  {visitorName}
                </button>
              </div>
            </div>
          )}

          {/* Outcome Prediction Badge */}
          <div
            data-tour="record-score-outcome"
            className="flex items-center justify-center p-3 rounded-xl bg-[#0D1520] border border-[#192738] text-xs font-semibold text-center"
          >
            {isLocalWinner && (
              <span className="text-[#38BDF8] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Victoria para {localName} (+{pointsPerWin} pts{pointsPerLoss > 0 ? ` · Derrota +${pointsPerLoss} pts` : ''})
              </span>
            )}
            {isVisitorWinner && (
              <span className="text-[#00E599] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Victoria para {visitorName} (+{pointsPerWin} pts{pointsPerLoss > 0 ? ` · Derrota +${pointsPerLoss} pts` : ''})
              </span>
            )}
            {isDraw && (
              <span className="text-amber-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                Empate (+{pointsPerDraw} {pointsPerDraw === 1 ? 'pto' : 'pts'} c/u
                {pointsPerPenaltyWin > 0 && !match.isFriendly && penaltyWinnerTeamId === match.teamLocalId
                  ? ` · ${localName} +${pointsPerPenaltyWin} en penales`
                  : pointsPerPenaltyWin > 0 && !match.isFriendly && penaltyWinnerTeamId === match.teamVisitorId
                    ? ` · ${visitorName} +${pointsPerPenaltyWin} en penales`
                    : ''}
                )
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleAbandon}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSaving}
              icon={isSaving ? Loader2 : Save}
              data-tour="record-score-save"
            >
              {isSaving ? 'Guardando...' : 'Guardar Marcador'}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}
