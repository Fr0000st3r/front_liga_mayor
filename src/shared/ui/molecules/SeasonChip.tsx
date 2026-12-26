import React from 'react'

export interface SeasonChipProps {
  label?: string
  className?: string
}

export const SeasonChip: React.FC<SeasonChipProps> = ({
  label = 'APERTURA 2026',
  className = '',
}) => {
  return (
    <div className={`season-chip ${className}`}>
      <span>•</span>
      {label}
    </div>
  )
}

export default SeasonChip
