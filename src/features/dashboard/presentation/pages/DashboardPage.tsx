import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLeagues } from '../../../leagues/application/hooks/useLeagues'
import { useTournaments } from '../../../tournaments/application/hooks/useTournaments'
import { useTeams } from '../../../teams/application/hooks/useTeams'
import { useVenues } from '../../../venues/application/hooks/useVenues'
import { DashboardLayout } from '../../../../shared/ui/templates/DashboardLayout'
import { LeagueSettingsModal } from '../../../leagues/presentation/components/LeagueSettingsModal'
import { TournamentsCard } from '../../../tournaments/presentation/components/TournamentsCard'
import { TeamsCard } from '../../../teams/presentation/components/TeamsCard'
import { EmptyLeagueSummary } from '../../../leagues/presentation/components/EmptyLeagueSummary'
import { ResumenView } from '../views/ResumenView'
import { trackActivity } from '../../../../shared/activity/activityTracker'

export const DashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { myLeague, leagues, isLoading, isCreating, createLeague, error } = useLeagues()

  const activeLeague = myLeague || (leagues.length > 0 ? leagues[0] : null)
  const leagueTitle = activeLeague ? activeLeague.name : 'MI LIGA'

  const {
    tournaments,
    isLoading: isLoadingTournaments,
    fetchTournaments,
  } = useTournaments(activeLeague?.id)

  const { teams } = useTeams(activeLeague?.id)
  const { venues } = useVenues(activeLeague?.id)

  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const rawView = searchParams.get('view') || 'resumen'
  const activeNav = rawView === 'torneos' ? 'resumen' : rawView

  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(() => {
    const saved = localStorage.getItem('lm_active_tournament_id')
    return saved ? Number(saved) : null
  })

  // Sincronizar selección de torneo por evento global
  useEffect(() => {
    const handleTournamentSelect = (e: Event) => {
      const customEvent = e as CustomEvent<{ id?: number; tournamentId?: number }>
      const nextId = customEvent.detail?.id ?? customEvent.detail?.tournamentId
      if (nextId) {
        setSelectedTournamentId(nextId)
      }
    }
    window.addEventListener('lm-tournament-selected', handleTournamentSelect)
    return () => window.removeEventListener('lm-tournament-selected', handleTournamentSelect)
  }, [])

  // Auto-seleccionar torneo
  const activeTournament =
    (selectedTournamentId && tournaments.find((t) => t.id === selectedTournamentId)) ||
    tournaments.find((t) => t.isActive !== false && t.status !== 'cancelled' && t.status !== 'completed') ||
    tournaments[0] ||
    null

  const handleNavChange = (id: string) => {
    setSearchParams({ view: id })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Registrar vista de sección en el tracker de actividad
  useEffect(() => {
    trackActivity('page_viewed', {
      section: activeNav,
      leagueId: activeLeague?.id,
      metadata: { view: activeNav },
    })
  }, [activeNav, activeLeague?.id])

  return (
    <DashboardLayout
      leagueTitle={leagueTitle}
      leagueSlug={activeLeague?.slug}
      selectedTournamentId={activeTournament?.id}
      onSelectTournament={(tournament) => setSelectedTournamentId(tournament.id)}
      activeNav={activeNav}
      onNavChange={handleNavChange}
    >
      {/* Si aún no tiene liga creada y no está cargando */}
      {!isLoading && !activeLeague ? (
        <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 animate-fadeIn">
          <EmptyLeagueSummary
            onCreateLeague={createLeague}
            isCreating={isCreating}
            error={error}
          />
        </main>
      ) : (
        <>
          {/* Main Content Area - Renderizado de Vistas SPA sin recargar página */}
          <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 z-10">
            {activeNav === 'resumen' && (
              <div className="animate-fadeIn">
                <ResumenView
                  leagueId={activeLeague?.id}
                  tournaments={tournaments}
                  selectedTournament={activeTournament}
                  teamsCount={teams.length}
                  venuesCount={venues.length}
                  isLoading={isLoading || isLoadingTournaments}
                  onNavigateToView={handleNavChange}
                  onTournamentCreated={() => {
                    fetchTournaments()
                    setSearchParams({ view: 'resumen' })
                  }}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                />
              </div>
            )}

            {activeNav === 'fixture' && (
              <div className="w-full animate-fadeIn">
                <TournamentsCard
                  leagueId={activeLeague?.id}
                  defaultTab="fixture"
                  standaloneFixture
                  initialSelectedTournamentId={activeTournament?.id}
                />
              </div>
            )}

            {activeNav === 'tabla' && (
              <div className="w-full animate-fadeIn">
                <TournamentsCard
                  leagueId={activeLeague?.id}
                  defaultTab="standings"
                  standaloneStandings
                  initialSelectedTournamentId={activeTournament?.id}
                  onNavigateToFixture={() => handleNavChange('fixture')}
                />
              </div>
            )}

            {activeNav === 'equipos' && (
              <div className="w-full animate-fadeIn">
                <TeamsCard leagueId={activeLeague?.id} />
              </div>
            )}

            {activeNav === 'configuracion' && (
              <div className="w-full animate-fadeIn">
                <LeagueSettingsModal
                  variant="page"
                  league={activeLeague || undefined}
                  slug={activeLeague?.slug}
                />
              </div>
            )}
          </main>

          {/* Modal de Ajustes */}
          <LeagueSettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            league={activeLeague || undefined}
            slug={activeLeague?.slug}
          />
        </>
      )}
    </DashboardLayout>
  )
}

export default DashboardPage
