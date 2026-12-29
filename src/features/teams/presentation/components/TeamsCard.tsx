import React, { useEffect, useState } from 'react'
import {
  Users,
  Plus,
  Sparkles,
  CheckCircle2,
  X,
  AlertCircle,
  Shield,
  ChevronRight,
  HelpCircle,
} from 'lucide-react'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import { TEAMS_MAIN_TOUR } from '../../../../shared/onboarding/teamsTour'
import { Team } from '../../domain/entities/Team'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { useTeams } from '../../application/hooks/useTeams'
import { TeamPlayersView } from '../../../players/presentation/components/TeamPlayersView'

interface TeamsCardProps {
  leagueId?: number
}

export const TeamsCard: React.FC<TeamsCardProps> = ({ leagueId }) => {
  const {
    teams,
    isLoading,
    isCreating,
    error,
    createTeam,
    clearError,
  } = useTeams(leagueId)

  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const { isLoaded: isOnboardingLoaded, startTour } = useOnboarding()

  useEffect(() => {
    if (selectedTeam || !isOnboardingLoaded || isLoading) return
    const timer = window.setTimeout(() => {
      startTour(TEAMS_MAIN_TOUR)
    }, 450)
    return () => window.clearTimeout(timer)
  }, [selectedTeam, isOnboardingLoaded, isLoading, startTour])
  const [newTeamName, setNewTeamName] = useState('')
  const [formValidation, setFormValidation] = useState<string | null>(null)

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    const trimmed = newTeamName.trim()

    if (!trimmed) {
      setFormValidation('Por favor ingresa el nombre del equipo.')
      return
    }

    if (trimmed.length < 2) {
      setFormValidation('El nombre del equipo debe tener al menos 2 caracteres.')
      return
    }

    const created = await createTeam(trimmed)
    if (created) {
      setNewTeamName('')
      setShowCreateForm(false)
      setFormValidation(null)
    }
  }

  return (
    <div className="rounded-3xl bg-[#0F1722]/95 border border-[#1E2E42] shadow-2xl p-6 sm:p-7 relative overflow-hidden backdrop-blur-xl space-y-5">
      {/* Top Accent Line Cyan / Emerald */}
      <div
        className={`absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent ${
          selectedTeam ? 'via-[#00E599]' : 'via-[#38BDF8]'
        } to-transparent opacity-80 transition-colors`}
      />

      {/* Subtle Team Brand Watermark */}
      {selectedTeam ? (
        <TeamLogo
          teamId={selectedTeam.id}
          name={selectedTeam.name}
          logoUrl={selectedTeam.logoUrl}
          logoVariants={selectedTeam.logoVariants}
          variant="watermark"
          size="2xl"
          className="absolute inset-0 m-auto w-[min(78%,28rem)] h-[min(78%,28rem)] max-w-full max-h-full opacity-[0.07] pointer-events-none select-none object-contain"
        />
      ) : (
        <TeamLogo
          variant="watermark"
          size="2xl"
          className="absolute -right-8 -bottom-8 w-56 h-56 opacity-[0.04] pointer-events-none"
        />
      )}

      {/* Si hay un equipo seleccionado -> Vista de Jugadores */}
      {selectedTeam ? (
        <TeamPlayersView
          team={selectedTeam}
          onBack={() => setSelectedTeam(null)}
        />
      ) : (
        /* Si NO hay equipo seleccionado -> Vista Normal de Lista de Equipos */
        <>
          {/* Header */}
          <div data-tour="teams-header" className="flex items-center justify-between gap-3 pb-4 border-b border-[#1A283A]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[#38BDF8] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-white tracking-tight">
                    Equipos Registrados
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#162536] border border-[#22384F] text-[10px] font-semibold text-gray-300">
                    {isLoading ? '...' : teams.length}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Selecciona un equipo para ver y agregar jugadores
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startTour(TEAMS_MAIN_TOUR, { force: true })}
                title="Ver guía de Equipos"
                aria-label="Ver guía de Equipos"
                className="p-2 rounded-xl bg-[#121E2C] hover:bg-[#1A2A3D] border border-[#21354A] text-gray-400 hover:text-[#c7ff00] transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
              </button>

              {!showCreateForm && (
                <span data-tour="teams-create-btn" className="inline-flex">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setShowCreateForm(true)
                      setFormValidation(null)
                    }}
                    icon={Plus}
                    iconPosition="left"
                    className="text-xs hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
                  >
                    Nuevo Equipo
                  </Button>
                </span>
              )}
            </div>
          </div>

          {/* Error alert */}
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

          {/* Quick Create Team Form (Inline) */}
          {showCreateForm && (
            <form
              onSubmit={handleCreateTeam}
              className="p-4 sm:p-5 rounded-2xl bg-[#121E2C] border border-[#233A52] space-y-3.5 animate-fadeIn"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Sparkles className="w-4 h-4 text-[#38BDF8]" />
                  <span>Registrar Nuevo Equipo</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false)
                    setNewTeamName('')
                    setFormValidation(null)
                  }}
                  disabled={isCreating}
                  className="text-gray-400 hover:text-white p-1 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="w-full flex-1">
                  <Input
                    placeholder="Nombre del equipo (ej. Águilas FC)"
                    value={newTeamName}
                    onChange={(e) => {
                      setNewTeamName(e.target.value)
                      if (formValidation) setFormValidation(null)
                    }}
                    error={formValidation || undefined}
                    disabled={isCreating}
                    autoFocus
                  />
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isCreating}
                    className="flex-1 sm:flex-initial bg-[#38BDF8] text-[#051924] hover:bg-[#60cdff] shadow-[#38bdf8]/20 focus:ring-[#38BDF8]"
                  >
                    Guardar
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    disabled={isCreating}
                    onClick={() => {
                      setShowCreateForm(false)
                      setNewTeamName('')
                      setFormValidation(null)
                    }}
                    className="flex-1 sm:flex-initial"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </form>
          )}

          {/* Teams List / Empty State */}
          <div className="space-y-2.5">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 py-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-[#0B121C]/70 border border-[#162333] flex items-center gap-3"
                  >
                    <div className="w-11 h-11 rounded-xl skeleton-shimmer shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-3/4 skeleton-shimmer rounded-md" />
                      <div className="h-2.5 w-1/2 skeleton-shimmer rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            ) : teams.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#0B121C]/60 border border-dashed border-[#1E2E42] text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#14202E] text-gray-400 flex items-center justify-center mx-auto">
                  <Shield className="w-5 h-5 text-[#38BDF8]" />
                </div>
                <h3 className="text-sm font-bold text-white">No hay equipos registrados</h3>
                <p className="text-xs text-gray-400 max-w-xs mx-auto">
                  Registra los clubes participantes para asociarlos a los torneos de esta liga.
                </p>
              </div>
            ) : (
              <div data-tour="teams-list" className="divide-y divide-[#162333]">
                {teams.map((team) => (
                  <div
                    key={team.id}
                    onClick={() => setSelectedTeam(team)}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-[#131F2E]/90 hover:border-[#38BDF8]/20 border border-transparent transition-all duration-150 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <TeamLogo
                        teamId={team.id}
                        logoUrl={team.logoUrl}
                        logoVariants={team.logoVariants}
                        size="md"
                        name={team.name}
                      />
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#38BDF8] transition-colors">
                          {team.name}
                        </h4>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400 mt-0.5">
                          <span>ID #{team.id}</span>
                          <span>•</span>
                          <span className="text-[#00E599] font-medium">Ver plantilla</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E599]/10 border border-[#00E599]/25 text-[10px] font-semibold text-[#00E599]">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        {team.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-[#38BDF8] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
