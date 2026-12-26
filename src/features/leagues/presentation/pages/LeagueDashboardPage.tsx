import React, { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useLeagues } from '../../application/hooks/useLeagues'
import { useTournaments } from '../../../tournaments/application/hooks/useTournaments'
import { useTeams } from '../../../teams/application/hooks/useTeams'
import { useVenues } from '../../../venues/application/hooks/useVenues'
import { DashboardLayout } from '../../../../shared/ui/templates/DashboardLayout'
import { TeamsCard } from '../../../teams/presentation/components/TeamsCard'
import { TournamentsCard } from '../../../tournaments/presentation/components/TournamentsCard'
import { LeagueHeroBanner } from '../components/LeagueHeroBanner'
import { LeagueSettingsModal } from '../components/LeagueSettingsModal'
import { EmptyLeagueSummary } from '../components/EmptyLeagueSummary'
import { ResumenView } from '../../../dashboard/presentation/views/ResumenView'

export const LeagueDashboardPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { myLeague, leagues, isLoading, isCreating, createLeague, error } = useLeagues()

  const currentLeague = myLeague || leagues.find((l) => l.slug === slug) || (leagues.length > 0 ? leagues[0] : null)
  const leagueTitle = currentLeague ? currentLeague.name : slug ? slug.replace(/-/g, ' ').toUpperCase() : 'MI LIGA'

  const {
    tournaments,
    isLoading: isLoadingTournaments,
    fetchTournaments,
  } = useTournaments(currentLeague?.id)

  const { teams } = useTeams(currentLeague?.id)
  const { venues } = useVenues(currentLeague?.id)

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

  // Auto-seleccionar primer torneo activo si no hay ninguno seleccionado
  const activeTournament =
    (selectedTournamentId && tournaments.find((t) => t.id === selectedTournamentId)) ||
    tournaments.find((t) => t.isActive !== false && t.status !== 'cancelled' && t.status !== 'completed') ||
    tournaments[0] ||
    null

  const handleNavChange = (id: string) => {
    setSearchParams({ view: id })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <DashboardLayout
      leagueTitle={leagueTitle}
      leagueSlug={slug || currentLeague?.slug}
      selectedTournamentId={activeTournament?.id}
      onSelectTournament={(tournament) => setSelectedTournamentId(tournament.id)}
      activeNav={activeNav}
      onNavChange={handleNavChange}
      footerExtra="Gestión de Liga"
    >
      {/* Si aún no tiene liga creada y no está cargando */}
      {!isLoading && !currentLeague ? (
        <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 animate-fadeIn">
          <EmptyLeagueSummary
            onCreateLeague={createLeague}
            isCreating={isCreating}
            error={error}
          />
        </main>
      ) : (
        /* Main Content Area - Renderizado de Vistas SPA sin recargar página */
        <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 z-10">
          {activeNav === 'resumen' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Portada Hero Banner de la Liga en Card: Solo se presenta en la sección de Resumen */}
            <LeagueHeroBanner
              leagueId={currentLeague?.id}
              leagueTitle={leagueTitle}
              slug={slug || currentLeague?.slug}
              isLoading={isLoading}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />

            <ResumenView
              leagueId={currentLeague?.id}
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
              leagueId={currentLeague?.id}
              defaultTab="fixture"
              standaloneFixture
              initialSelectedTournamentId={activeTournament?.id}
            />
          </div>
        )}

        {activeNav === 'tabla' && (
          <div className="w-full animate-fadeIn">
            <TournamentsCard
              leagueId={currentLeague?.id}
              defaultTab="standings"
              standaloneStandings
              initialSelectedTournamentId={activeTournament?.id}
              onNavigateToFixture={() => handleNavChange('fixture')}
            />
          </div>
        )}

        {activeNav === 'equipos' && (
          <div className="w-full animate-fadeIn">
            <TeamsCard leagueId={currentLeague?.id} />
          </div>
        )}

        {activeNav === 'configuracion' && (
          <div className="w-full animate-fadeIn">
            <LeagueSettingsModal
              variant="page"
              league={currentLeague || undefined}
              slug={slug || currentLeague?.slug}
            />
          </div>
        )}
        </main>
      )}

      {/* Modal de Ajustes de la Liga */}
      <LeagueSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        league={currentLeague || undefined}
        slug={slug || currentLeague?.slug}
      />
    </DashboardLayout>
  )
}

export default LeagueDashboardPage
