import React, { useState } from 'react'
import {
  LayoutGrid,
  Calendar,
  TableProperties,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../../../features/auth/presentation/context/AuthContext'
import { Avatar } from '../atoms/Avatar'
import { SidebarNavItem } from '../molecules/SidebarNavItem'
import { BetaBadgeEasterEgg } from '../molecules/BetaBadgeEasterEgg'

export type SidebarNavItemDef = {
  id: string
  label: string
  icon: React.ReactNode
}

export interface SidebarProps {
  activeNav?: string
  onNavChange?: (id: string, label: string) => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  isOpen?: boolean
  onClose?: () => void
  className?: string
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav: controlledActiveNav,
  onNavChange,
  isCollapsed: controlledCollapsed,
  onToggleCollapse,
  isOpen = false,
  onClose,
  className = '',
}) => {
  const [internalActiveNav, setInternalActiveNav] = useState('resumen')
  const { user, logout } = useAuth()
  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.name || 'Carlos Mendoza'
  const avatarInitials =
    user?.firstName && user?.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
      : user?.name
      ? user.name.slice(0, 2).toUpperCase()
      : 'CM'
  const [internalCollapsed, setInternalCollapsed] = useState(() => {
    try {
      return localStorage.getItem('lm_sidebar_collapsed') === 'true'
    } catch {
      return false
    }
  })

  const isCollapsed = controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed
  const activeNav = controlledActiveNav !== undefined ? controlledActiveNav : internalActiveNav

  const handleToggleCollapse = () => {
    if (onToggleCollapse) {
      onToggleCollapse()
    } else {
      const next = !internalCollapsed
      setInternalCollapsed(next)
      try {
        localStorage.setItem('lm_sidebar_collapsed', String(next))
      } catch {
        // Ignorar
      }
      window.dispatchEvent(new CustomEvent('lm-sidebar-collapse', { detail: { isCollapsed: next } }))
    }
  }

  const handleSelect = (item: SidebarNavItemDef) => {
    if (onNavChange) {
      onNavChange(item.id, item.label)
    } else {
      setInternalActiveNav(item.id)
    }

    if (onClose) {
      onClose()
    }
  }

  const navItems: SidebarNavItemDef[] = [
    { id: 'resumen', label: 'Resumen de Torneo', icon: <LayoutGrid size={19} className="icon" /> },
    { id: 'fixture', label: 'Rol de juegos', icon: <Calendar size={19} className="icon" /> },
    { id: 'tabla', label: 'Tabla general', icon: <TableProperties size={19} className="icon" /> },
    { id: 'equipos', label: 'Equipos y Jugadores', icon: <Users size={19} className="icon" /> },
    { id: 'configuracion', label: 'Reglas y Configuración', icon: <Settings size={19} className="icon" /> },
  ]

  return (
    <>
      {/* Backdrop overlay para móvil */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-30 lg:hidden animate-fadeIn"
          onClick={onClose}
        />
      )}

      <aside
        className={`sidebar ${isCollapsed ? 'sidebar-collapsed' : ''} ${
          isOpen ? 'sidebar-open' : ''
        } ${className}`}
      >
        {/* Cabecera del Sidebar con Botón de Colapso */}
        <div className={`flex items-center mb-3 ${isCollapsed ? 'justify-center' : 'justify-between px-2'}`}>
          {!isCollapsed && (
            <p className="sidebar-label !mb-0 !p-0">CENTRO DE CONTROL</p>
          )}

          <div className="flex items-center gap-1">
            {/* Botón de Colapsar / Expandir */}
            <button
              type="button"
              onClick={handleToggleCollapse}
              className="hidden md:flex items-center justify-center w-7 h-7 rounded-lg text-gray-400 hover:text-[#c7ff00] hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors cursor-pointer"
              title={isCollapsed ? 'Expandir menú lateral' : 'Colapsar menú lateral'}
            >
              {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>

            {/* Botón de Cerrar en Móvil */}
            {isOpen && (
              <button
                type="button"
                onClick={onClose}
                className="md:hidden flex items-center justify-center w-7 h-7 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                title="Cerrar menú"
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        {/* Lista de Navegación */}
        <nav data-tour="sidebar-nav" className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden pr-0.5">
          {navItems.map((item) => {
            const isActive =
              activeNav === item.id ||
              activeNav === item.label ||
              activeNav.toLowerCase() === item.id.toLowerCase()

            return (
              <SidebarNavItem
                key={item.id}
                id={item.id}
                label={item.label}
                icon={item.icon}
                isActive={isActive}
                isCollapsed={isCollapsed}
                onClick={() => handleSelect(item)}
              />
            )
          })}
        </nav>

        {/* Usuario en móvil (dentro del menú hamburguesa) */}
        <div className="md:hidden mt-3 pt-3 border-t border-[#1E2E42] flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar initials={avatarInitials} />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{displayName}</p>
              <span className="text-[10px] text-gray-400 font-mono truncate block">
                @{user?.name || 'director'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onClose) onClose()
              logout()
            }}
            className="text-rose-400 hover:text-rose-300 p-2 rounded-lg hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer"
            title="Cerrar Sesión"
            aria-label="Cerrar Sesión"
          >
            <LogOut size={16} />
          </button>
        </div>

        <BetaBadgeEasterEgg isCollapsed={isCollapsed} />
      </aside>
    </>
  )
}

export default Sidebar
