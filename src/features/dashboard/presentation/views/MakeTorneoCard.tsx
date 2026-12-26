import React, { useState } from 'react'
import {
  Sparkles,
  Layers,
  Shield,
  Plus,
  CheckCircle2,
  AlertCircle,
  Lock,
  Zap,
  HelpCircle,
} from 'lucide-react'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import { RESUMEN_NEW_TOUR } from '../../../../shared/onboarding/resumenTour'
import { useTournaments } from '../../../tournaments/application/hooks/useTournaments'
import { useCategories } from '../../../categories/application/hooks/useCategories'
import { useTeams } from '../../../teams/application/hooks/useTeams'

export interface MakeTorneoCardProps {
  leagueId?: number
  onTournamentCreated?: (tournamentId: number) => void
  onNavigateToTeams?: () => void
}

export const MakeTorneoCard: React.FC<MakeTorneoCardProps> = ({
  leagueId,
  onTournamentCreated,
  onNavigateToTeams,
}) => {
  const { createTournament, isCreating, error, clearError } = useTournaments(leagueId)
  const {
    categories,
    isLoading: isLoadingCategories,
    createCategory,
    isCreatingCategory,
  } = useCategories(leagueId)
  const { teams } = useTeams(leagueId)
  const { startTour } = useOnboarding()

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [tournamentTypeId, setTournamentTypeId] = useState<number>(2) // 2: Round Robin, 1: Knockout
  const [hasReturnLeg, setHasReturnLeg] = useState(false)
  const [hasPlayoffs, setHasPlayoffs] = useState(true)
  const [playoffTeamsCount, setPlayoffTeamsCount] = useState<number>(8)

  const [validationError, setValidationError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const hasAttemptedDefaultCategoryRef = React.useRef(false)

  // Auto-seleccionar primera categoría o crear "Por defecto" si no hay ninguna
  React.useEffect(() => {
    if (isLoadingCategories) return

    if (categories.length > 0) {
      if (!categoryId) {
        setCategoryId(categories[0].id.toString())
      }
      return
    }

    if (!isCreatingCategory && !hasAttemptedDefaultCategoryRef.current) {
      hasAttemptedDefaultCategoryRef.current = true
      createCategory({ name: 'Por defecto' }).then((created) => {
        if (created) {
          setCategoryId(created.id.toString())
        }
      })
    }
  }, [categories, categoryId, isLoadingCategories, isCreatingCategory, createCategory])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setValidationError(null)

    const trimmed = name.trim()
    const catIdNum = parseInt(categoryId, 10)

    if (!trimmed || trimmed.length < 3) {
      setValidationError('El nombre del torneo debe tener al menos 3 caracteres (ej. Apertura 2026).')
      return
    }

    if (!categoryId || isNaN(catIdNum) || catIdNum <= 0) {
      setValidationError('Debes seleccionar o crear una categoría para este torneo.')
      return
    }

    const isKnockout = tournamentTypeId === 1

    const payload = {
      categoryId: catIdNum,
      name: trimmed,
      tournamentTypeId,
      hasReturnLeg,
      hasPlayoffs: !isKnockout ? hasPlayoffs : false,
      playoffTeamsCount: !isKnockout && hasPlayoffs ? Number(playoffTeamsCount) : null,
      playoffHasReturnLeg: !isKnockout && hasPlayoffs ? true : false,
      pointsPerWin: !isKnockout ? 3 : undefined,
      pointsPerDraw: !isKnockout ? 1 : undefined,
      pointsPerLoss: !isKnockout ? 0 : undefined,
      pointsPerPenaltyWin: !isKnockout ? 0 : undefined,
    }

    const created = await createTournament(payload)
    if (created) {
      setSuccessMessage(`¡Torneo "${created.name}" creado con éxito! Iniciando centro operativo...`)
      if (onTournamentCreated) {
        onTournamentCreated(created.id)
      }
    }
  }

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header del Onboarding "makeTorneo" - Compacto y optimizado */}
      <div
        data-tour="resumen-make-torneo"
        className="p-4 sm:p-5 rounded-2xl bg-[#0F1722]/90 border border-[#1E2E42] flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden backdrop-blur-xl"
      >
        <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#c7ff00] to-transparent opacity-80" />

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#c7ff00]/15 border border-[#c7ff00]/30 text-[#c7ff00] text-[10px] font-mono font-bold uppercase tracking-wider">
              <Sparkles size={12} className="text-[#c7ff00]" />
              ESTADO: MAKETORNEO // INICIAL
            </span>
            <span className="text-gray-400 font-mono text-[11px]">
              Motor Berger v2.6 activo
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
            Tu Liga aún no tiene un Torneo Activo
          </h2>

          <p className="text-gray-400 text-xs leading-relaxed max-w-2xl">
            Configura y activa tu primera competencia para habilitar el calendario de jornadas, tabla de posiciones y control de partidos.
          </p>
        </div>

        {/* Badge Informativo de Equipos */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => startTour(RESUMEN_NEW_TOUR, { force: true })}
            title="Ver guía de esta sección"
            aria-label="Ver guía de esta sección"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#111A24] border border-[#21354A] text-gray-400 hover:text-[#c7ff00] hover:border-[#c7ff00]/40 transition-colors"
          >
            <HelpCircle size={16} />
          </button>
          <div className="p-2.5 px-3.5 rounded-xl bg-[#111A24] border border-[#21354A] flex items-center gap-2.5">
            <Shield size={16} className="text-[#c7ff00]" />
            <div className="text-xs font-mono">
              <span className="text-gray-400 block text-[10px] uppercase">Clubes Registrados</span>
              <strong className="text-white text-sm">{teams.length}</strong>
            </div>
          </div>
          {teams.length < 2 && onNavigateToTeams && (
            <button
              type="button"
              onClick={onNavigateToTeams}
              className="text-xs font-mono text-[#38BDF8] hover:underline cursor-pointer px-3 py-2 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/20"
            >
              + Equipos
            </button>
          )}
        </div>
      </div>

      {/* Grid de 2 Columnas para Optimizar Espacio Vertical y Horizontal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Columna Izquierda: Formato de Competencia (col-span-5) */}
        <div className="lg:col-span-5 space-y-3">
          <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-400">
            1. Formato de Competencia
          </label>

          {/* Opción 1: Round Robin */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setTournamentTypeId(2)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setTournamentTypeId(2)
            }}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
              tournamentTypeId === 2
                ? 'bg-[#c7ff00]/10 border-[#c7ff00] shadow-lg shadow-[#c7ff00]/10'
                : 'bg-[#0F1722] border-[#1E2E42] hover:border-gray-500'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#c7ff00]/20 text-[#c7ff00] flex items-center justify-center shrink-0">
                <Layers size={18} />
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#c7ff00] text-[#090d0e]">
                RECOMENDADO
              </span>
            </div>

            <h3 className="text-sm font-bold text-white mt-2.5 uppercase">Todos contra Todos (Liga Regular)</h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Algoritmo Berger activo. Genera fixture balanceado de jornadas por fecha con tabla de posiciones y liguilla opcional.
            </p>

            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-mono text-[#c7ff00]">
              <CheckCircle2 size={13} />
              <span>Canchas sin solapamiento de horarios</span>
            </div>
          </div>

          {/* Opción 2: Torneo Relámpago (Inactivo - Próximamente) */}
          <div
            aria-disabled="true"
            className="p-4 rounded-2xl border border-[#1C2C3D] bg-[#0A121D]/60 opacity-60 cursor-not-allowed select-none relative transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                <Zap size={18} />
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30">
                PRÓXIMAMENTE
              </span>
            </div>

            <h3 className="text-sm font-bold text-gray-300 mt-2.5 uppercase">Torneo Relámpago</h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Eliminación directa express a partido único o ida y vuelta. Formato eliminatorio ideal para copas de fin de semana o pretemporadas.
            </p>

            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-mono text-amber-400/90">
              <Lock size={13} />
              <span>Modalidad en desarrollo para próximas versiones</span>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Formulario de Lanzamiento (col-span-7) */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 rounded-2xl bg-[#0F1722]/95 border border-[#1E2E42] space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1A283A]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">
                2. Datos y Reglas de Competencia
              </span>
              <span className="text-[10px] font-mono text-[#c7ff00] font-bold uppercase">
                {tournamentTypeId === 2 ? 'Modo Round Robin' : 'Modo Relámpago'}
              </span>
            </div>

            {/* Mensajes de Validación o Éxito */}
            {validationError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2.5 animate-fadeIn">
                <AlertCircle size={15} className="shrink-0 text-rose-400" />
                <span>{validationError}</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2.5 animate-fadeIn">
                <AlertCircle size={15} className="shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 rounded-xl bg-[#c7ff00]/15 border border-[#c7ff00]/30 text-xs text-[#c7ff00] flex items-center gap-2.5 animate-fadeIn font-mono">
                <CheckCircle2 size={15} className="shrink-0 text-[#c7ff00]" />
                <span>{successMessage}</span>
              </div>
            )}

            <Input
              label="Nombre del Torneo"
              placeholder="ej. Torneo Apertura 2026"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (validationError) setValidationError(null)
              }}
              required
              disabled={isCreating}
            />

            {/* Opciones avanzadas del formato Round Robin */}
            {tournamentTypeId === 2 && (
              <div className="p-3.5 rounded-xl bg-[#111A24] border border-[#21354A] flex flex-wrap items-center justify-between gap-3 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-gray-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={hasReturnLeg}
                    onChange={(e) => setHasReturnLeg(e.target.checked)}
                    className="w-4 h-4 rounded border-[#21354A] text-[#c7ff00] focus:ring-[#c7ff00] bg-[#0B121C]"
                  />
                  <span>Ida y Vuelta (Torneo Largo)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-gray-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={hasPlayoffs}
                    onChange={(e) => setHasPlayoffs(e.target.checked)}
                    className="w-4 h-4 rounded border-[#21354A] text-[#c7ff00] focus:ring-[#c7ff00] bg-[#0B121C]"
                  />
                  <span>Incluir Liguilla</span>
                </label>

                {hasPlayoffs && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>Clasificados:</span>
                    <select
                      value={playoffTeamsCount}
                      onChange={(e) => setPlayoffTeamsCount(Number(e.target.value))}
                      className="bg-[#0F1722] border border-[#21354A] text-white rounded px-2 py-1 text-xs outline-none"
                    >
                      <option value={4}>Top 4</option>
                      <option value={8}>Top 8</option>
                      <option value={16}>Top 16</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* Botón CTA Principal Lime */}
            <div className="flex items-center justify-end pt-2">
              <Button
                type="submit"
                isLoading={isCreating}
                icon={Plus}
                iconPosition="left"
                className="w-full sm:w-auto !bg-[#c7ff00] !text-[#090d0e] hover:!bg-[#b5ea00] shadow-[0_0_20px_rgba(199,255,0,0.25)] font-extrabold uppercase font-mono tracking-wider text-xs px-6 py-2.5 cursor-pointer"
              >
                Crear y Activar Torneo
              </Button>
            </div>
          </form>
        </div>
      </div>

    </div>
  )
}

export default MakeTorneoCard
