import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Lock, Trophy, Repeat, Zap, AlertCircle, CheckCircle2, Settings2 } from 'lucide-react'
import { Tournament, UpdateTournamentData } from '../../domain/entities/Tournament'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'

interface EditTournamentRulesModalProps {
  isOpen: boolean
  onClose: () => void
  tournament: Tournament
  isPlayoffsStage: boolean
  isSaving: boolean
  onSave: (data: UpdateTournamentData) => Promise<Tournament | null>
}

export const EditTournamentRulesModal: React.FC<EditTournamentRulesModalProps> = ({
  isOpen,
  onClose,
  tournament,
  isPlayoffsStage,
  isSaving,
  onSave,
}) => {
  const isKnockout = tournament.tournamentTypeId === 1 || tournament.type === 'knockout'
  const typeName =
    tournament.tournamentType?.name || (isKnockout ? 'Torneo Relámpago' : 'Todos contra Todos')

  const [name, setName] = useState(tournament.name)
  const [hasReturnLeg, setHasReturnLeg] = useState(Boolean(tournament.hasReturnLeg))
  const [hasPlayoffs, setHasPlayoffs] = useState(Boolean(tournament.hasPlayoffs))
  const [playoffTeamsCount, setPlayoffTeamsCount] = useState<number>(
    tournament.playoffTeamsCount || 8
  )
  const [playoffHasReturnLeg, setPlayoffHasReturnLeg] = useState(
    Boolean(tournament.playoffHasReturnLeg)
  )
  const [validationError, setValidationError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setName(tournament.name)
      setHasReturnLeg(Boolean(tournament.hasReturnLeg))
      setHasPlayoffs(Boolean(tournament.hasPlayoffs))
      setPlayoffTeamsCount(tournament.playoffTeamsCount || 8)
      setPlayoffHasReturnLeg(Boolean(tournament.playoffHasReturnLeg))
      setValidationError(null)
    }
  }, [isOpen, tournament])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    if (name.trim().length < 3) {
      setValidationError('El nombre del torneo debe tener al menos 3 caracteres.')
      return
    }

    const payload: UpdateTournamentData = {
      name: name.trim(),
    }

    if (!isPlayoffsStage) {
      payload.hasReturnLeg = hasReturnLeg
      if (!isKnockout) {
        payload.hasPlayoffs = hasPlayoffs
        payload.playoffTeamsCount = hasPlayoffs ? playoffTeamsCount : null
        payload.playoffHasReturnLeg = hasPlayoffs ? playoffHasReturnLeg : false
      }
    }

    const updated = await onSave(payload)
    if (updated) {
      onClose()
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-3xl bg-[#0F1722] border border-[#1E2E42] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1A283A]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] flex items-center justify-center">
              <Settings2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Editar Reglas del Torneo</h3>
              <p className="text-[11px] text-gray-400">Ajusta la configuración permitida</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {isPlayoffsStage && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                El torneo ya se encuentra en <strong>fase de liguilla</strong>. La modalidad y la
                cantidad de clasificados están bloqueadas.
              </span>
            </div>
          )}

          {/* Nombre del torneo */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300">Nombre del Torneo</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Torneo Apertura 2026"
            />
          </div>

          {/* Campos bloqueados por regla: Formato y Puntos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#0B111A] border border-[#1A283A] space-y-1 opacity-80">
              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Trophy className="w-3.5 h-3.5 text-[#c7ff00]" />
                  Formato
                </span>
                <Lock className="w-3.5 h-3.5 text-gray-500" />
              </div>
              <p className="text-xs font-bold text-white">{typeName}</p>
              <p className="text-[10px] text-gray-500">No modificable</p>
            </div>

            {!isKnockout && (
              <div className="p-3.5 rounded-2xl bg-[#0B111A] border border-[#1A283A] space-y-1 opacity-80">
                <div className="flex items-center justify-between text-[11px] text-gray-400">
                  <span className="font-semibold">Sistema de Puntos</span>
                  <Lock className="w-3.5 h-3.5 text-gray-500" />
                </div>
                <p className="text-xs font-bold text-white font-mono">
                  {tournament.pointsPerWin ?? 3}G / {tournament.pointsPerDraw ?? 1}E /{' '}
                  {tournament.pointsPerLoss ?? 0}P / {tournament.pointsPerPenaltyWin ?? 0}Pen
                </p>
                <p className="text-[10px] text-gray-500">No modificable</p>
              </div>
            )}
          </div>

          {/* Modalidad (Fase Regular) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 text-[#38BDF8]" />
                Modalidad {isKnockout ? '(Eliminación)' : '(Fase Regular)'}
              </label>
              {isPlayoffsStage && <Lock className="w-3.5 h-3.5 text-amber-400" />}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { value: false, label: 'Solo Ida (Partido Único)' },
                { value: true, label: 'Ida y Vuelta' },
              ].map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  disabled={isPlayoffsStage}
                  onClick={() => setHasReturnLeg(opt.value)}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-all text-left flex items-center justify-between ${
                    hasReturnLeg === opt.value
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-white'
                      : 'bg-[#121D2C] border-[#1E2E42] text-gray-400 hover:border-[#2E4663]'
                  } ${isPlayoffsStage ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <span>{opt.label}</span>
                  {hasReturnLeg === opt.value && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Liguilla (solo Todos contra Todos) */}
          {!isKnockout && (
            <div className="p-4 rounded-2xl bg-[#111B29] border border-[#1E2E42] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#00E599]" />
                  <span className="text-xs font-bold text-white">Fase de Liguilla</span>
                </div>
                <button
                  type="button"
                  disabled={isPlayoffsStage}
                  onClick={() => setHasPlayoffs((prev) => !prev)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                    hasPlayoffs
                      ? 'bg-[#00E599]/20 text-[#00E599] border border-[#00E599]/40'
                      : 'bg-[#182536] text-gray-400 border border-[#26384E]'
                  } ${isPlayoffsStage ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {hasPlayoffs ? 'Activada' : 'Desactivada'}
                </button>
              </div>

              {hasPlayoffs && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-gray-300">
                      Equipos que pasan a Liguilla
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[2, 4, 8, 16].map((count) => (
                        <button
                          key={count}
                          type="button"
                          disabled={isPlayoffsStage}
                          onClick={() => setPlayoffTeamsCount(count)}
                          className={`py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                            playoffTeamsCount === count
                              ? 'bg-[#00E599]/20 border-[#00E599]/60 text-[#00E599]'
                              : 'bg-[#0F1722] border-[#1E2E42] text-gray-400 hover:text-white'
                          } ${isPlayoffsStage ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          Top {count}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-gray-300">
                      Modalidad de Liguilla
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: false, label: 'Partido Único' },
                        { value: true, label: 'Ida y Vuelta' },
                      ].map((opt) => (
                        <button
                          key={String(opt.value)}
                          type="button"
                          disabled={isPlayoffsStage}
                          onClick={() => setPlayoffHasReturnLeg(opt.value)}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                            playoffHasReturnLeg === opt.value
                              ? 'bg-[#00E599]/15 border-[#00E599]/50 text-white'
                              : 'bg-[#0F1722] border-[#1E2E42] text-gray-400'
                          } ${isPlayoffsStage ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {validationError && <p className="text-xs text-rose-400">{validationError}</p>}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#1A283A]">
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
              Guardar Cambios
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}
