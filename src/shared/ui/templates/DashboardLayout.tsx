import React, { useState, useEffect } from 'react'
import { Sparkles } from 'lucide-react'
import { Navbar } from '../organisms/Navbar'
import { Sidebar } from '../organisms/Sidebar'
import { Tournament } from '../../../features/tournaments/domain/entities/Tournament'

export interface DashboardLayoutProps {
  leagueTitle?: string
  leagueSlug?: string
  selectedTournamentId?: number
  onSelectTournament?: (tournament: Tournament) => void
  activeNav?: string
  onNavChange?: (id: string, label: string) => void
  footerExtra?: React.ReactNode
  children: React.ReactNode
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  leagueTitle,
  leagueSlug,
  selectedTournamentId,
  onSelectTournament,
  activeNav,
  onNavChange,
  footerExtra,
  children,
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('lm_sidebar_collapsed') === 'true'
    } catch {
      return false
    }
  })
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail && typeof detail.isCollapsed === 'boolean') {
        setIsSidebarCollapsed(detail.isCollapsed)
      }
    }
    window.addEventListener('lm-sidebar-collapse', handler)
    return () => window.removeEventListener('lm-sidebar-collapse', handler)
  }, [])

  return (
    <div className="min-h-screen w-full bg-[#080D14] text-gray-100 flex flex-col font-sans selection:bg-[#00E599] selection:text-black">
      {/* Background ambient lighting */}
      <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#00E599]/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-[#0EA5E9]/10 rounded-full blur-[180px] pointer-events-none" />

      {/* Organismo: Top Navigation Bar */}
      <Navbar
        leagueTitle={leagueTitle}
        leagueSlug={leagueSlug}
        selectedTournamentId={selectedTournamentId}
        onSelectTournament={onSelectTournament}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
      />

      {/* Organismo: Barra de Navegación Lateral (Sidebar Colapsable) */}
      <Sidebar
        activeNav={activeNav}
        onNavChange={onNavChange}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => {
          const next = !isSidebarCollapsed
          setIsSidebarCollapsed(next)
          try {
            localStorage.setItem('lm_sidebar_collapsed', String(next))
          } catch {
            // Ignorar
          }
        }}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Contenido Principal con padding responsivo según el estado del sidebar */}
      <div
        className={`flex-1 flex flex-col transition-all duration-200 ${
          isSidebarCollapsed ? 'md:pl-[68px]' : 'md:pl-[250px]'
        }`}
      >
        {children}

        {/* Footer */}
        <footer className="w-full px-4 sm:px-6 lg:px-8 py-3.5 border-t border-[#121B27] text-right text-xs text-gray-400 z-10 bg-[#080D14]/80">
          <div className="w-full max-w-[1600px] mx-auto flex flex-col sm:flex-row items-end sm:items-center justify-end gap-3">
            <div>© 2026 Liga Mayor MX</div>
            {footerExtra && (
              <div className="flex items-center gap-2 text-[11px] text-[#00E599]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{footerExtra}</span>
              </div>
            )}
          </div>
        </footer>
      </div>
    </div>
  )
}

export default DashboardLayout
