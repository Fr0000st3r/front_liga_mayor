import React from 'react'

export interface BadgeProps {
  children?: React.ReactNode
  variant?: 'lime' | 'sky' | 'rose' | 'dark'
  size?: 'sm' | 'md'
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'lime',
  size = 'md',
  className = '',
}) => {
  const variantClasses = {
    lime: 'bg-[#c7ff00]/15 text-[#c7ff00] border-[#c7ff00]/30',
    sky: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
    rose: 'bg-[#ef204b] text-white border-transparent',
    dark: 'bg-[#162536] text-gray-300 border-[#22384F]',
  }

  const sizeClasses = {
    sm: 'text-[9px] px-1.5 py-0.5',
    md: 'text-[10px] px-2 py-0.5',
  }

  return (
    <span
      className={`inline-flex items-center justify-center font-mono font-bold uppercase rounded-md border ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </span>
  )
}

export default Badge
