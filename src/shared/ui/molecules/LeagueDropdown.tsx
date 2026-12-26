import React, { useState, useRef, useEffect } from 'react'
import { Trophy, ChevronDown, CheckCircle2, Loader2 } from 'lucide-react'
import { League } from '../../../features/leagues/domain/entities/League'

export interface LeagueDropdownProps {
  leagues: League[]
  activeLeagueName: string
  currentLeagueId?: number
  isLoading?: boolean
  onSelectLeague: (league: League) => void
  className?: string
}

export const LeagueDropdown: React.FC<LeagueDropdownProps> = ({
  leagues,
  activeLeagueName,
  currentLeagueId,
  isLoading = false,
  onSelectLeague,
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

  if (leagues.length === 0) return null

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#10171d] hover:bg-[#17222c] border border-white/5 text-[#c7ff00] font-mono text-[11px] font-bold transition-colors cursor-pointer"
        title="Cambiar de Liga"
      >
        <Trophy size={13} className="text-[#c7ff00] shrink-0" />
        <span className="truncate max-w-[130px] uppercase">{activeLeagueName}</span>
        <ChevronDown
          size={13}
          className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 rounded-xl bg-[#0F1722] border border-[#21354A] shadow-2xl py-2 z-50 animate-fadeIn backdrop-blur-xl">
          <div className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 border-b border-[#1A2A3D] flex items-center justify-between">
            <span>Ligas Disponibles</span>
            <span className="text-[#c7ff00]">{leagues.length}</span>
          </div>
          <div className="max-h-56 overflow-y-auto py-1 px-1.5 space-y-1">
            {isLoading ? (
              <div className="py-3 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                <Loader2 size={14} className="animate-spin text-[#c7ff00]" />
                <span>Cargando...</span>
              </div>
            ) : (
              leagues.map((league) => {
                const isSelected = league.id === currentLeagueId
                return (
                  <button
                    key={league.id}
                    type="button"
                    onClick={() => {
                      setIsOpen(false)
                      onSelectLeague(league)
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#c7ff00]/15 text-[#c7ff00] font-bold border border-[#c7ff00]/30'
                        : 'text-gray-300 hover:text-white hover:bg-[#162536]'
                    }`}
                  >
                    <span className="truncate uppercase">{league.name}</span>
                    {isSelected && <CheckCircle2 size={13} className="text-[#c7ff00] shrink-0" />}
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

export default LeagueDropdown
