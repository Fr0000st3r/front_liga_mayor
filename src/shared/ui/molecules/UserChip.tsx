import React, { useState, useRef, useEffect } from 'react'
import { LogOut } from 'lucide-react'
import { Avatar } from '../atoms/Avatar'

export interface UserChipProps {
  displayName: string
  roleName?: string
  initials: string
  username?: string
  leagueName?: string
  onLogout: () => void
  className?: string
}

export const UserChip: React.FC<UserChipProps> = ({
  displayName,
  roleName = 'Director de Liga',
  initials,
  username,
  leagueName,
  onLogout,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={`relative ${className}`} ref={menuRef}>
      <div
        className="user-chip cursor-pointer select-none"
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') setIsOpen(!isOpen)
        }}
      >
        <Avatar initials={initials} />

        <div>
          <p>{displayName}</p>
          <span>{roleName}</span>
        </div>
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-52 rounded-xl bg-[#0F1722] border border-[#21354A] shadow-2xl py-1.5 z-50 animate-fadeIn backdrop-blur-xl">
          <div className="px-3.5 py-2 border-b border-[#1A2A3D]">
            <p className="text-xs font-bold text-white truncate">{displayName}</p>
            {username && (
              <p className="text-[10px] text-gray-400 font-mono truncate">@{username}</p>
            )}
          </div>

          {leagueName && (
            <div className="px-3.5 py-1.5 text-[10px] font-mono text-[#c7ff00] border-b border-[#1A2A3D] uppercase">
              Liga: {leagueName}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setIsOpen(false)
              onLogout()
            }}
            className="w-full px-3.5 py-2 text-left text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-2 transition cursor-pointer"
          >
            <LogOut size={14} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default UserChip
