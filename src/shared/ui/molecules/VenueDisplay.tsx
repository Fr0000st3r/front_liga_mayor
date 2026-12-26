import React from 'react'
import { MapPin } from 'lucide-react'

export interface VenueDisplayProps {
  address: string
  className?: string
}

export const VenueDisplay: React.FC<VenueDisplayProps> = ({
  address,
  className = '',
}) => {
  return (
    <div className={`venue ${className}`} title={address}>
      <MapPin size={16} className="icon" />
      <span className="truncate max-w-[220px]">{address}</span>
    </div>
  )
}

export default VenueDisplay
