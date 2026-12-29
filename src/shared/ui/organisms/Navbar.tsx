import React, { useState, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import { useAuth } from '../../../features/auth/presentation/context/AuthContext'
import { useLeagues } from '../../../features/leagues/application/hooks/useLeagues'
import { useTournaments } from '../../../features/tournaments/application/hooks/useTournaments'
import { Tournament } from '../../../features/tournaments/domain/entities/Tournament'
import { BrandMark } from '../atoms/BrandMark'
import { UserChip } from '../molecules/UserChip'
import { TournamentSelect } from '../molecules/TournamentSelect'

export interface NavbarProps {
  leagueTitle?: string
  leagueSlug?: string
  selectedTournamentId?: number
  onSelectTournament?: (tournament: Tournament) => void
  onToggleMobileSidebar?: () => void
  onNewAction?: () => void
  actionLabel?: string
}

export const Navbar: React.FC<NavbarProps> = ({
  leagueTitle,
  leagueSlug,
  selectedTournamentId,
  onSelectTournament,
  onToggleMobileSidebar,
}) => {
  const { user, logout } = useAuth()
  const location = useLocation()

  const { leagues } = useLeagues()

  // Liga activa actual
  const currentLeague =
    leagues.find((l) => l.slug === leagueSlug) ||
    leagues.find((l) => location.pathname.includes(l.slug)) ||
    (leagues.length > 0 ? leagues[0] : null)

  const activeLeagueName = currentLeague?.name || leagueTitle || 'Liga Mayor'
  const isLeagueActive = location.pathname.startsWith('/dashboard/league')

  // Carga de torneos activos de la liga / cuenta
  const { tournaments, isLoading: isLoadingTournaments } = useTournaments(currentLeague?.id)

  // Filtrado de torneos activos
  const activeTournaments = useMemo(() => {
    const active = tournaments.filter((t) => {
      if (t.isActive === false) return false
      const s = (t.status || '').toLowerCase()
      return s !== 'cancelled' && s !== 'completed' && s !== 'finished'
    })
    return active.length > 0 ? active : tournaments.filter((t) => t.isActive !== false)
  }, [tournaments])

  // Estado del torneo seleccionado
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Sincronizar torneo seleccionado
  React.useEffect(() => {
    if (activeTournaments.length === 0) {
      setSelectedTournament(null)
      return
    }

    if (selectedTournamentId) {
      const found = activeTournaments.find((t) => t.id === selectedTournamentId)
      if (found) {
        setSelectedTournament(found)
        return
      }
    }

    const savedId = localStorage.getItem('lm_active_tournament_id')
    if (savedId) {
      const found = activeTournaments.find((t) => t.id === Number(savedId))
      if (found) {
        setSelectedTournament(found)
        return
      }
    }

    setSelectedTournament(activeTournaments[0])
  }, [activeTournaments, selectedTournamentId])

  const handleSelectTournament = (tournament: Tournament) => {
    setSelectedTournament(tournament)
    localStorage.setItem('lm_active_tournament_id', String(tournament.id))
    if (onSelectTournament) {
      onSelectTournament(tournament)
    }
    window.dispatchEvent(new CustomEvent('lm-tournament-selected', { detail: tournament }))
  }

  // Nombre formateado para mostrar
  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.name || 'Carlos Mendoza'

  // Iniciales para avatar
  const avatarInitials =
    user?.firstName && user?.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
      : user?.name
      ? user.name.slice(0, 2).toUpperCase()
      : 'CM'

  return (
    <>
      <header className="topbar">
        {/* Brand: Escudo estilizado y títulos */}
        <Link to="/dashboard" className="brand group select-none" aria-label="Liga Mayor MX - Ir al inicio">
          <BrandMark initials="LM" size={40} />
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-1.5">
              <p className="brand-name">
                <span className="block sm:inline">LIGA</span>{' '}
                <span className="block sm:inline">MAYOR</span>{' '}
                <span className="brand-name-accent block sm:inline">MX</span>
              </p>
            </div>
            <p className="brand-tagline">
              <span className="brand-tagline-dot" aria-hidden="true" />
              CONTROL DEPORTIVO
            </p>
          </div>
        </Link>

        {/* Selector de Torneos Activos (Action Lime) - Centrado en móvil, izquierda en desktop */}
        <div data-tour="tournament-select" className="flex-1 md:flex-none flex justify-center md:justify-start shrink-0">
          <TournamentSelect
            tournaments={activeTournaments}
            selectedTournament={selectedTournament}
            isLoading={isLoadingTournaments}
            onSelectTournament={handleSelectTournament}
          />
        </div>

        {/* Nombre de la Liga: A la derecha del select de torneo, centrado y armonioso */}
        <div className="hidden md:flex flex-1 items-center justify-center px-3 min-w-0">
          <div
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0F1722]/90 border border-[#1E2E42] shadow-[0_0_20px_rgba(0,0,0,0.35)] max-w-full"
            title={activeLeagueName}
          >
            <span className="w-2 h-2 rounded-full bg-[#00E599] shadow-[0_0_8px_rgba(0,229,153,0.8)] shrink-0" />
            <span className="font-heading font-extrabold text-sm lg:text-base uppercase tracking-wider text-white truncate">
              Liga · {activeLeagueName}
            </span>
          </div>
        </div>

        {/* Chip de Usuario con Avatar e Información (solo desktop/tablet) */}
        <div data-tour="user-chip" className="hidden md:inline-flex shrink-0">
          <UserChip
            displayName={displayName}
            roleName="Director de Liga"
            initials={avatarInitials}
            username={user?.name}
            leagueName={isLeagueActive ? activeLeagueName : undefined}
            onLogout={logout}
          />
        </div>

        {/* Botón de Menú Móvil */}
        <div
          className="mobile-menu"
          role="button"
          tabIndex={0}
          onClick={() => {
            if (onToggleMobileSidebar) {
              onToggleMobileSidebar()
            } else {
              setMobileOpen(!mobileOpen)
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              if (onToggleMobileSidebar) {
                onToggleMobileSidebar()
              } else {
                setMobileOpen(!mobileOpen)
              }
            }
          }}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </div>
      </header>

      {/* Menú Drawer Móvil alternativo */}
      {mobileOpen && (
        <div className="fixed top-[62px] left-0 right-0 bg-[#080E13]/98 backdrop-blur-xl border-b border-[#21354A] p-4 flex flex-col gap-3.5 shadow-2xl z-40 animate-fadeIn lg:hidden">
          {/* Selector de Torneo Móvil */}
          <div className="p-2.5 rounded-xl bg-[#121E2C] border border-[#21354A] space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 uppercase tracking-wider">
              <span>Torneo Activo</span>
              <span className="text-[#c7ff00] font-bold">
                {activeTournaments.length} {activeTournaments.length === 1 ? 'disponible' : 'disponibles'}
              </span>
            </div>

            <div className="space-y-1 max-h-40 overflow-y-auto">
              {activeTournaments.map((t) => {
                const isSelected = selectedTournament?.id === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      handleSelectTournament(t)
                      setMobileOpen(false)
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-mono transition-colors ${
                      isSelected
                        ? 'bg-[#c7ff00] text-[#090d0e] font-bold'
                        : 'text-gray-300 hover:bg-[#1A2A3D]'
                    }`}
                  >
                    <span className="truncate uppercase">{t.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[#1E2E42] flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-white">{displayName}</p>
              <span className="text-[10px] text-gray-400 font-mono">@{user?.name || 'director'}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                logout()
              }}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1.5 p-1.5 rounded hover:bg-rose-500/10 transition-colors"
            >
              <LogOut size={14} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
