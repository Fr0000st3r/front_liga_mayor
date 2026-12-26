import React, { useState, useRef, useEffect } from 'react'
import { Trophy, ChevronDown, CheckCircle2, Loader2 } from 'lucide-react'
import { Tournament } from '../../../features/tournaments/domain/entities/Tournament'

export interface TournamentSelectProps {
  tournaments: Tournament[]
  selectedTournament: Tournament | null
  isLoading?: boolean
  onSelectTournament: (tournament: Tournament) => void
  className?: string
}

export const TournamentSelect: React.FC<TournamentSelectProps> = ({
  tournaments,
  selectedTournament,
  isLoading = false,
  onSelectTournament,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="action action-lime quick-action"
        title={selectedTournament ? `Torneo activo: ${selectedTournament.name}` : 'Seleccionar torneo activo'}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {isLoading ? (
          <>
            <Loader2 size={15} className="animate-spin text-[#090d0e] shrink-0" />
            <span>Cargando...</span>
          </>
        ) : (
          <>
            <Trophy size={15} className="shrink-0 stroke-[2.5]" />
            <span className="truncate max-w-[125px] sm:max-w-[145px]">
              {selectedTournament
                ? selectedTournament.name
                : tournaments.length > 0
                ? tournaments[0].name
                : 'Sin Torneos'}
            </span>
            <ChevronDown
              size={14}
              className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            />
          </>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-xl bg-[#0F1722] border border-[#21354A] shadow-2xl py-2 z-50 animate-fadeIn backdrop-blur-xl">
          <div className="px-3.5 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 border-b border-[#1A283A] flex items-center justify-between">
            <span>Torneos Activos</span>
            <span className="text-[#c7ff00] font-bold">
              {tournaments.length} {tournaments.length === 1 ? 'disponible' : 'disponibles'}
            </span>
          </div>

          <div className="max-h-60 overflow-y-auto py-1 px-1.5 space-y-1">
            {isLoading ? (
              <div className="py-4 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                <Loader2 size={14} className="animate-spin text-[#c7ff00]" />
                <span>Cargando torneos...</span>
              </div>
            ) : tournaments.length === 0 ? (
              <div className="py-4 px-3 text-center text-xs text-gray-400 space-y-1">
                <p className="font-semibold text-gray-300">Sin torneos activos</p>
                <p className="text-[10px] text-gray-500">No hay torneos registrados para esta liga</p>
              </div>
            ) : (
              tournaments.map((tournament) => {
                const isSelected = selectedTournament?.id === tournament.id
                return (
                  <button
                    key={tournament.id}
                    type="button"
                    onClick={() => {
                      onSelectTournament(tournament)
                      setIsOpen(false)
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#c7ff00]/15 text-[#c7ff00] font-bold border border-[#c7ff00]/30 shadow-sm'
                        : 'text-gray-300 hover:text-white hover:bg-[#162536] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#c7ff00] text-[#090d0e]'
                            : 'bg-[#152438] text-gray-400 border border-[#21354A]'
                        }`}
                      >
                        <Trophy size={12} className="stroke-[2.5]" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-bold uppercase tracking-wide leading-tight">
                          {tournament.name}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                          {tournament.tournamentType?.name ||
                            (tournament.tournamentTypeId === 1 ? 'Eliminación' : 'Round Robin')}
                          {tournament.teams ? ` • ${tournament.teams.length} equipos` : ''}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <CheckCircle2 size={14} className="text-[#c7ff00] shrink-0 stroke-[2.5]" />
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default TournamentSelect
