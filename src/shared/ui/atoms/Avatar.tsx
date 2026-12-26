import React from 'react'

export interface AvatarProps {
  initials: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export const Avatar: React.FC<AvatarProps> = ({
  initials,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: '!w-7 !h-7 text-[10px]',
    md: 'w-[38px] h-[38px] text-[11px]',
    lg: '!w-10 !h-10 text-xs',
  }

  return (
    <div className={`avatar ${sizeClasses[size]} ${className}`}>
      {initials}
    </div>
  )
}

export default Avatar
