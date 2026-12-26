import React from 'react'
import { Settings, Cpu } from 'lucide-react'

export interface BergerEngineCardProps {
  version?: string
  description?: string
  statusText?: string
  isCollapsed?: boolean
  className?: string
}

export const BergerEngineCard: React.FC<BergerEngineCardProps> = ({
  version = 'v2.6',
  description = 'Algoritmo Round Robin activo sin solapamiento de canchas.',
  statusText = 'Sistema operativo',
  isCollapsed = false,
  className = '',
}) => {
  return (
    <div
      className={`engine-card ${className}`}
      title={isCollapsed ? `Berger Engine ${version} — ${statusText}` : undefined}
    >
      {isCollapsed ? (
        <div className="flex flex-col items-center gap-2 py-1">
          <Cpu size={16} className="text-[#31e6f2]" />
          <div className="engine-status !gap-0">
            <i />
          </div>
        </div>
      ) : (
        <>
          <div>
            <Settings size={15} />
            <span>BERGER ENGINE</span>
            <b>{version}</b>
          </div>

          <p>{description}</p>

          <div className="engine-status">
            <i />
            <span>{statusText}</span>
          </div>
        </>
      )}
    </div>
  )
}

export default BergerEngineCard
