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
} from 'lucide-react'
import { SidebarNavItem } from '../molecules/SidebarNavItem'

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

        {/* Distintivo sutil de Beta Cerrada */}
        <div className="pt-3 mt-auto border-t border-[#162232]/80 flex justify-center">
          <div className="relative group inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1722]/90 border border-[#21354A] hover:border-[#38BDF8]/50 transition-colors cursor-default select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse shrink-0" />
            {!isCollapsed && (
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-300 group-hover:text-[#38BDF8] transition-colors">
                Beta
              </span>
            )}

            {/* Tooltip al hacer hover */}
            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-[#0B121C] border border-[#21354A] shadow-xl whitespace-nowrap text-[11px] font-medium text-gray-200 z-50">
              Estás probando una beta cerrada
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
