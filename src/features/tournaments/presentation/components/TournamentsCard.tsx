import React, { useState } from 'react'
import {
  Trophy,
  Plus,
  Sparkles,
  CheckCircle2,
  X,
  AlertCircle,
  Calendar,
  ChevronRight,
  GitBranch,
  TableProperties,
  ArrowLeftRight,
  Zap,
} from 'lucide-react'
import { Tournament } from '../../domain/entities/Tournament'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { useTournaments } from '../../application/hooks/useTournaments'
import { useCategories } from '../../../categories/application/hooks/useCategories'
import { TournamentDetailView } from './TournamentDetailView'

interface TournamentsCardProps {
  leagueId?: number
  defaultTab?: 'details' | 'standings' | 'fixture'
  standaloneFixture?: boolean
  standaloneStandings?: boolean
  initialSelectedTournamentId?: number
  onNavigateToFixture?: () => void
}

export const TournamentsCard: React.FC<TournamentsCardProps> = ({
  leagueId,
  defaultTab = 'details',
  standaloneFixture = false,
  standaloneStandings = false,
  initialSelectedTournamentId,
  onNavigateToFixture,
}) => {
  const {
    tournaments,
    tournamentTypes,
    isLoading,
    isCreating,
    error,
    createTournament,
    clearError,
  } = useTournaments(leagueId)

  const {
    categories,
    isLoading: isLoadingCategories,
    createCategory,
    isCreatingCategory,
  } = useCategories(leagueId)

  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Auto-seleccionar torneo si se especifica pestaña especial (standings, fixture) o initialSelectedTournamentId
  React.useEffect(() => {
    if (tournaments.length === 0) return

    if (initialSelectedTournamentId) {
      const found = tournaments.find((t) => t.id === initialSelectedTournamentId)
      if (found) {
        setSelectedTournament(found)
        return
      }
    }

    if (defaultTab !== 'details' && !selectedTournament) {
      const savedId = localStorage.getItem('lm_active_tournament_id')
      const target = (savedId && tournaments.find((t) => t.id === Number(savedId))) || tournaments[0]
      if (target) {
        setSelectedTournament(target)
      }
    }
  }, [tournaments, initialSelectedTournamentId, defaultTab])

  // Escuchar evento lm-tournament-selected
  React.useEffect(() => {
    const handleTournamentSelect = (e: Event) => {
      const customEvent = e as CustomEvent<{ id?: number; tournamentId?: number }>
      const targetId = customEvent.detail?.id ?? customEvent.detail?.tournamentId
      if (targetId) {
        const found = tournaments.find((t) => t.id === targetId)
        if (found) {
          setSelectedTournament(found)
        }
      }
    }

    window.addEventListener('lm-tournament-selected', handleTournamentSelect)
    return () => {
      window.removeEventListener('lm-tournament-selected', handleTournamentSelect)
    }
  }, [tournaments])

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const hasAttemptedDefaultCategoryRef = React.useRef(false)

  // Auto-select first category when categories load, or create "Por defecto" if none exist
  React.useEffect(() => {
    if (isLoadingCategories) return

    if (categories.length > 0) {
      if (!categoryId || !categories.some((c) => c.id.toString() === categoryId)) {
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

  // 1: Eliminación Directa, 2: Todos contra Todos
  const [tournamentTypeId, setTournamentTypeId] = useState<number>(2)
  const [hasReturnLeg, setHasReturnLeg] = useState(false)
  const [hasPlayoffs, setHasPlayoffs] = useState(true)
  const [playoffTeamsCount, setPlayoffTeamsCount] = useState<number>(8)
  const [playoffHasReturnLeg, setPlayoffHasReturnLeg] = useState(true)
  const [pointsPerWin, setPointsPerWin] = useState('3')
  const [pointsPerDraw, setPointsPerDraw] = useState('1')
  const [pointsPerLoss, setPointsPerLoss] = useState('0')
  const [pointsPerPenaltyWin, setPointsPerPenaltyWin] = useState('0')
  const [formValidation, setFormValidation] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const resetForm = () => {
    setName('')
    setCategoryId(categories[0]?.id.toString() || '')
    setTournamentTypeId(2)
    setHasReturnLeg(false)
    setHasPlayoffs(true)
    setPlayoffTeamsCount(8)
    setPlayoffHasReturnLeg(true)
    setPointsPerWin('3')
    setPointsPerDraw('1')
    setPointsPerLoss('0')
    setPointsPerPenaltyWin('0')
    setFormValidation(null)
  }

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setFormValidation(null)
    setSuccessMsg(null)

    const trimmedName = name.trim()
    const catIdNum = parseInt(categoryId, 10)

    if (!trimmedName || trimmedName.length < 3) {
      setFormValidation('El nombre del torneo debe tener al menos 3 caracteres.')
      return
    }

    if (!categoryId || isNaN(catIdNum) || catIdNum <= 0) {
      setFormValidation('Selecciona una categoría para el torneo.')
      return
    }

    const isKnockout = tournamentTypeId === 1

    const payload = {
      categoryId: catIdNum,
      name: trimmedName,
      tournamentTypeId,
      hasReturnLeg,
      hasPlayoffs: !isKnockout ? hasPlayoffs : false,
      playoffTeamsCount: !isKnockout && hasPlayoffs ? Number(playoffTeamsCount) : null,
      playoffHasReturnLeg: !isKnockout && hasPlayoffs ? playoffHasReturnLeg : false,
      pointsPerWin: !isKnockout ? parseInt(pointsPerWin || '3', 10) : undefined,
      pointsPerDraw: !isKnockout ? parseInt(pointsPerDraw || '1', 10) : undefined,
      pointsPerLoss: !isKnockout ? parseInt(pointsPerLoss || '0', 10) : undefined,
      pointsPerPenaltyWin: !isKnockout ? parseInt(pointsPerPenaltyWin || '0', 10) : undefined,
    }

    const created = await createTournament(payload)
    if (created) {
      resetForm()
      setShowCreateForm(false)
      setSuccessMsg(`¡Torneo "${created.name}" creado exitosamente!`)
      setTimeout(() => setSuccessMsg(null), 4000)
    }
  }

  // Obtenemos los nombres dinámicos del catálogo si están disponibles
  const roundRobinType = tournamentTypes.find((t) => t.id === 2)
  const roundRobinLabel = roundRobinType?.name || 'Todos contra Todos'
  const knockoutLabel = 'Torneo Relámpago'

  return (
    <div className="rounded-3xl bg-[#0F1722]/95 border border-[#1E2E42] shadow-2xl p-6 sm:p-7 relative overflow-hidden backdrop-blur-xl space-y-5">
      {/* Top Accent Gradient Emerald */}
      <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#00E599] to-transparent opacity-80" />

      {/* Subtle Brand Watermark */}
      <TeamLogo
        variant="watermark"
        size="2xl"
        className="absolute -right-8 -bottom-8 w-56 h-56 opacity-[0.035] pointer-events-none"
      />

      {/* Si hay un torneo seleccionado -> Vista de Detalle del Torneo */}
      {selectedTournament ? (
        <TournamentDetailView
          tournament={selectedTournament}
          defaultTab={defaultTab}
          standaloneFixture={standaloneFixture}
          standaloneStandings={standaloneStandings}
          onNavigateToFixture={onNavigateToFixture}
          onBack={() => setSelectedTournament(null)}
        />
      ) : (
        /* Si NO hay torneo seleccionado -> Lista de Torneos y Formulario */
        <>
          {/* Header Contenedor */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#1A283A]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-white tracking-tight">
                    Torneos y Competencias
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#162536] border border-[#22384F] text-[10px] font-semibold text-gray-300">
                    {isLoading ? '...' : tournaments.length}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400">Apertura, Clausura, Copas y Liguillas</p>
              </div>
            </div>

            {!showCreateForm && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  setShowCreateForm(true)
                  setFormValidation(null)
                }}
                icon={Plus}
                iconPosition="left"
                className="text-xs"
              >
                Nuevo Torneo
              </Button>
            )}
          </div>

          {/* Success Alert */}
          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599] text-xs flex items-center gap-2.5 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-2.5 animate-fadeIn">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={clearError}
                className="text-rose-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Formulario para Nuevo Torneo */}
          {showCreateForm && (
            <form
              onSubmit={handleCreateTournament}
              className="p-5 sm:p-6 rounded-2xl bg-[#121E2C] border border-[#233A52] space-y-4 animate-fadeIn"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#1C2C3F]">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                  <Sparkles className="w-4 h-4 text-[#00E599]" />
                  <span>Crear Nuevo Torneo</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false)
                    resetForm()
                  }}
                  disabled={isCreating}
                  className="text-gray-400 hover:text-white p-1 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Nombre */}
                <Input
                  label="Nombre del Torneo"
                  placeholder="ej. Torneo Apertura 2026 o Copa Relámpago"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (formValidation) setFormValidation(null)
                  }}
                  disabled={isCreating}
                  required
                  autoFocus
                />

                {/* Selector de Formato / Tipo usando el catálogo */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-300 block">
                    Tipo de Torneo (Formato)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Opción Todos contra Todos (ID 2) */}
                    <button
                      type="button"
                      onClick={() => setTournamentTypeId(2)}
                      className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        tournamentTypeId === 2
                          ? 'bg-[#00E599]/10 border-[#00E599] text-white shadow-lg shadow-[#00E599]/10'
                          : 'bg-[#0A121D] border-[#1C2C3F] text-gray-400 hover:border-gray-600 hover:text-gray-200'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          tournamentTypeId === 2
                            ? 'bg-[#00E599] text-black font-bold'
                            : 'bg-[#152333] text-gray-400'
                        }`}
                      >
                        <TableProperties className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{roundRobinLabel}</h4>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          Fase regular por puntos con opción a Liguilla.
                        </p>
                      </div>
                    </button>

                    {/* Opción Torneo Relámpago (ID 1) - Inactivo / Próximamente */}
                    <div
                      aria-disabled="true"
                      className="p-3.5 rounded-xl border border-[#1C2C3F]/60 bg-[#0A121D]/50 text-gray-500 opacity-60 cursor-not-allowed select-none flex items-start justify-between gap-3 relative"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400/80 flex items-center justify-center shrink-0">
                          <Zap className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-gray-300">{knockoutLabel}</h4>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Eliminación directa express a partido único o ida y vuelta.
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30 shrink-0">
                        Próximamente
                      </span>
                    </div>
                  </div>
                </div>

                {/* Configuración específica según Formato */}
                <div className="p-4 rounded-xl bg-[#09111C] border border-[#1C2C3F] space-y-3.5">
                  <h4 className="text-xs font-bold text-[#00E599] flex items-center gap-1.5">
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Reglas y Configuración de {tournamentTypeId === 1 ? knockoutLabel : roundRobinLabel}
                  </h4>

                  {/* Si es Eliminación Directa (ID 1) */}
                  {tournamentTypeId === 1 && (
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="knockout_return_leg"
                        checked={hasReturnLeg}
                        onChange={(e) => setHasReturnLeg(e.target.checked)}
                        className="w-4 h-4 rounded text-[#00E599] bg-[#121E2C] border-[#25394E] focus:ring-[#00E599] focus:ring-offset-0 cursor-pointer"
                      />
                      <label htmlFor="knockout_return_leg" className="text-xs text-gray-300 cursor-pointer">
                        Partidos a <span className="text-white font-semibold">Ida y Vuelta</span> en todas las rondas
                      </label>
                    </div>
                  )}

                  {/* Si es Todos contra Todos (ID 2) */}
                  {tournamentTypeId === 2 && (
                    <div className="space-y-3">
                      {/* Ida y vuelta fase regular */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="rr_return_leg"
                          checked={hasReturnLeg}
                          onChange={(e) => setHasReturnLeg(e.target.checked)}
                          className="w-4 h-4 rounded text-[#00E599] bg-[#121E2C] border-[#25394E] focus:ring-[#00E599] focus:ring-offset-0 cursor-pointer"
                        />
                        <label htmlFor="rr_return_leg" className="text-xs text-gray-300 cursor-pointer">
                          Fase regular a <span className="text-white font-semibold">Ida y Vuelta</span> (Visita recíproca)
                        </label>
                      </div>

                      {/* Incluir Playoffs / Liguilla */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="rr_has_playoffs"
                          checked={hasPlayoffs}
                          onChange={(e) => setHasPlayoffs(e.target.checked)}
                          className="w-4 h-4 rounded text-[#00E599] bg-[#121E2C] border-[#25394E] focus:ring-[#00E599] focus:ring-offset-0 cursor-pointer"
                        />
                        <label htmlFor="rr_has_playoffs" className="text-xs text-gray-300 cursor-pointer">
                          Incluir <span className="text-white font-semibold">Liguilla / Fase Final</span> tras la fase regular
                        </label>
                      </div>

                      {/* Opciones de Playoffs si está activo */}
                      {hasPlayoffs && (
                        <div className="pl-6 pt-2 pb-1 border-l-2 border-[#00E599]/30 space-y-3 ml-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                            <div>
                              <label className="text-[11px] text-gray-400 block mb-1">
                                Equipos clasificados a Liguilla:
                              </label>
                              <select
                                value={playoffTeamsCount}
                                onChange={(e) => setPlayoffTeamsCount(Number(e.target.value))}
                                className="w-full bg-[#121E2C] border border-[#25394E] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E599]"
                              >
                                <option value={8}>8 Equipos (Cuartos de Final)</option>
                                <option value={4}>4 Equipos (Semifinales)</option>
                                <option value={2}>2 Equipos (Final Directa)</option>
                                <option value={16}>16 Equipos (Octavos de Final)</option>
                              </select>
                            </div>

                            <div className="flex items-center gap-2.5 pt-4 sm:pt-0">
                              <input
                                type="checkbox"
                                id="rr_playoff_return_leg"
                                checked={playoffHasReturnLeg}
                                onChange={(e) => setPlayoffHasReturnLeg(e.target.checked)}
                                className="w-4 h-4 rounded text-[#00E599] bg-[#121E2C] border-[#25394E] focus:ring-[#00E599] focus:ring-offset-0 cursor-pointer"
                              />
                              <label htmlFor="rr_playoff_return_leg" className="text-xs text-gray-300 cursor-pointer">
                                Liguilla a <span className="text-white font-semibold">Ida y Vuelta</span>
                              </label>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Puntuación */}
                      <div className="pt-2 border-t border-[#1C2C3F]">
                        <span className="text-[11px] text-gray-400 block mb-2 font-medium">
                          Puntuación por partido:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div>
                            <label className="text-[10px] text-gray-400 block mb-0.5">Victoria</label>
                            <Input
                              type="number"
                              value={pointsPerWin}
                              onChange={(e) => setPointsPerWin(e.target.value)}
                              min={0}
                              max={10}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 block mb-0.5">Empate</label>
                            <Input
                              type="number"
                              value={pointsPerDraw}
                              onChange={(e) => setPointsPerDraw(e.target.value)}
                              min={0}
                              max={10}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 block mb-0.5">Derrota</label>
                            <Input
                              type="number"
                              value={pointsPerLoss}
                              onChange={(e) => setPointsPerLoss(e.target.value)}
                              min={0}
                              max={10}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 block mb-0.5">Penales</label>
                            <Input
                              type="number"
                              value={pointsPerPenaltyWin}
                              onChange={(e) => setPointsPerPenaltyWin(e.target.value)}
                              min={0}
                              max={10}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {formValidation && (
                <p className="text-xs font-medium text-rose-400 animate-fadeIn">{formValidation}</p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isCreating}
                  onClick={() => {
                    setShowCreateForm(false)
                    resetForm()
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isCreating}
                  icon={Trophy}
                  iconPosition="left"
                >
                  Guardar Torneo
                </Button>
              </div>
            </form>
          )}

          {/* Lista de Torneos o Empty State */}
          <div className="space-y-2.5">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 py-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-[#0B121C]/70 border border-[#162333] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="h-4 w-1/2 skeleton-shimmer rounded-md" />
                      <div className="h-5 w-16 skeleton-shimmer rounded-full" />
                    </div>
                    <div className="h-3 w-2/3 skeleton-shimmer rounded-md" />
                    <div className="flex gap-2 pt-1">
                      <div className="h-6 w-20 skeleton-shimmer rounded-lg" />
                      <div className="h-6 w-20 skeleton-shimmer rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
            ) : tournaments.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#0B121C]/60 border border-dashed border-[#1E2E42] text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#14202E] text-gray-400 flex items-center justify-center mx-auto">
                  <Calendar className="w-5 h-5 text-[#00E599]" />
                </div>
                <h3 className="text-sm font-bold text-white">No hay torneos registrados</h3>
                <p className="text-xs text-gray-400 max-w-xs mx-auto">
                  Crea tu primer torneo para comenzar a generar roles de juego y tablas de posiciones.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#162333]">
                {tournaments.map((tournament) => {
                  const isKnockout = tournament.tournamentTypeId === 1 || tournament.type === 'knockout'
                  const typeTitle = tournament.tournamentType?.name || (isKnockout ? 'Eliminación Directa' : 'Todos contra Todos')

                  return (
                    <div
                      key={tournament.id}
                      onClick={() => {
                        setSelectedTournament(tournament)
                        localStorage.setItem('lm_active_tournament_id', String(tournament.id))
                        window.dispatchEvent(new CustomEvent('lm-tournament-selected', { detail: tournament }))
                      }}
                      className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-[#131F2E]/90 hover:border-[#00E599]/20 border border-transparent transition-all duration-150 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#122438] to-[#0D1926] border border-[#1E334D] text-[#00E599] font-bold text-sm flex items-center justify-center shrink-0 group-hover:border-[#00E599]/40 group-hover:scale-105 transition-all">
                          {isKnockout ? (
                            <GitBranch className="w-5 h-5" />
                          ) : (
                            <TableProperties className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#00E599] transition-colors">
                              {tournament.name}
                            </h4>
                            {tournament.category && (
                              <span className="px-2 py-0.5 rounded-md bg-[#182838] text-[10px] text-gray-300 font-medium border border-[#23384E]">
                                {tournament.category.name}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-gray-400 mt-1">
                            <span className="font-semibold text-gray-300">
                              {typeTitle}
                            </span>
                            <span>•</span>
                            {tournament.hasReturnLeg ? (
                              <span className="text-[#00E599]">Ida y Vuelta</span>
                            ) : (
                              <span>Partido Único</span>
                            )}
                            {!isKnockout && tournament.hasPlayoffs && (
                              <>
                                <span>•</span>
                                <span className="text-[#38BDF8] font-medium">
                                  Liguilla ({tournament.playoffTeamsCount || 8} clasificados)
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E599]/10 border border-[#00E599]/25 text-[10px] font-semibold text-[#00E599]">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          {tournament.status === 'draft' ? 'Borrador' : tournament.status || 'Activo'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-[#00E599] group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}

    </div>
  )
}
