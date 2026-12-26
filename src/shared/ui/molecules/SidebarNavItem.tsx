import React from 'react'

export interface SidebarNavItemProps {
  id: string
  label: string
  icon: React.ReactNode
  isActive: boolean
  isCollapsed?: boolean
  onClick: () => void
}

export const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  id,
  label,
  icon,
  isActive,
  isCollapsed = false,
  onClick,
}) => {
  return (
    <div
      className={`nav-item ${isActive ? 'nav-active' : ''}`}
      role="button"
      tabIndex={0}
      title={isCollapsed ? label : undefined}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onClick()
      }}
      data-nav-id={id}
    >
      {icon}
      <span>{label}</span>
      {isActive && <i />}
    </div>
  )
}

export default SidebarNavItem
