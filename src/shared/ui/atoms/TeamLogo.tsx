import React, { useState, useEffect } from 'react'
import type { TeamLogoVariants } from '../../../features/teams/domain/entities/Team'

export type TeamLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

export interface TeamLogoProps {
  teamId?: number
  name?: string
  logoUrl?: string | null
  logoVariants?: TeamLogoVariants | null
  size?: TeamLogoSize
  className?: string
  style?: React.CSSProperties
  disableHoverZoom?: boolean
  variant?: 'badge' | 'watermark' | 'flat'
}

const SIZE_VARIANT_MAP: Record<TeamLogoSize, Array<keyof TeamLogoVariants>> = {
  xs: ['64', '128', '256', '512'],
  sm: ['64', '128', '256', '512'],
  md: ['128', '256', '512', '64'],
  lg: ['128', '256', '512', '64'],
  xl: ['128', '256', '512', '64'],
  '2xl': ['256', '512', '128', '64'],
}

/**
 * Selecciona la variante WebP más ligera que cubre el tamaño solicitado (Retina @2x).
 * Si no existe aún en R2/BD, cae al `logoUrl` general o al archivo local de respaldo.
 */
export const resolveTeamLogoUrl = ({
  size = 'md',
  variant = 'badge',
  logoUrl,
  logoVariants,
  teamId,
  name,
}: {
  size?: TeamLogoSize
  variant?: 'badge' | 'watermark' | 'flat'
  logoUrl?: string | null
  logoVariants?: TeamLogoVariants | null
  teamId?: number
  name?: string
}): string | null => {
  if (logoVariants) {
    const preferredOrder: Array<keyof TeamLogoVariants> =
      variant === 'watermark'
        ? ['256', '512', '128', '64']
        : SIZE_VARIANT_MAP[size] || SIZE_VARIANT_MAP.md

    for (const key of preferredOrder) {
      const candidate = logoVariants[key]
      if (candidate) return candidate
    }
  }

  return logoUrl || getLocalTeamLogoPath(teamId, name)
}

/**
 * Resuelve la ruta local del logo usando la convención `public/logos/teams/{id_3_digitos}_{nombre}.png`.
 */
export const getLocalTeamLogoPath = (teamId?: number, name?: string): string | null => {
  if (!teamId || !name || !name.trim()) return null
  const paddedId = String(teamId).padStart(3, '0')
  const normalizedName = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')

  return normalizedName ? `/logos/teams/${paddedId}_${normalizedName}.png` : null
}

/**
 * Obtiene las iniciales del nombre del equipo.
 * Ejemplos:
 * - "Venados" -> "VE"
 * - "Real Madrid" -> "RM"
 * - "Club Deportivo Guadalajara" -> "CD"
 * - "A" -> "A"
 */
export const getTeamInitials = (name?: string): string => {
  if (!name || !name.trim()) return 'EQ'
  const clean = name.trim().replace(/[-_]/g, ' ')
  const words = clean.split(/\s+/).filter(Boolean)

  if (words.length === 1) {
    const single = words[0]
    return single.length >= 2 ? single.slice(0, 2).toUpperCase() : single.toUpperCase()
  }

  return (words[0][0] + words[1][0]).toUpperCase()
}

export interface TeamPalette {
  bg: string
  border: string
  text: string
  gradient: string
  glow: string
  accent: string
}

const PALETTES: TeamPalette[] = [
  {
    bg: 'bg-emerald-950/70',
    border: 'border-emerald-500/30 group-hover:border-emerald-400/60',
    text: 'text-[#00E599]',
    gradient: 'from-emerald-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-emerald-500/10',
    accent: '#00E599',
  },
  {
    bg: 'bg-sky-950/70',
    border: 'border-sky-500/30 group-hover:border-sky-400/60',
    text: 'text-[#38BDF8]',
    gradient: 'from-sky-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-sky-500/10',
    accent: '#38BDF8',
  },
  {
    bg: 'bg-indigo-950/70',
    border: 'border-indigo-500/30 group-hover:border-indigo-400/60',
    text: 'text-indigo-400',
    gradient: 'from-indigo-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-indigo-500/10',
    accent: '#818CF8',
  },
  {
    bg: 'bg-amber-950/70',
    border: 'border-amber-500/30 group-hover:border-amber-400/60',
    text: 'text-amber-400',
    gradient: 'from-amber-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-amber-500/10',
    accent: '#FBBF24',
  },
  {
    bg: 'bg-rose-950/70',
    border: 'border-rose-500/30 group-hover:border-rose-400/60',
    text: 'text-rose-400',
    gradient: 'from-rose-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-rose-500/10',
    accent: '#FB7185',
  },
  {
    bg: 'bg-teal-950/70',
    border: 'border-teal-500/30 group-hover:border-teal-400/60',
    text: 'text-teal-300',
    gradient: 'from-teal-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-teal-500/10',
    accent: '#2DD4BF',
  },
  {
    bg: 'bg-purple-950/70',
    border: 'border-purple-500/30 group-hover:border-purple-400/60',
    text: 'text-purple-300',
    gradient: 'from-purple-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-purple-500/10',
    accent: '#C084FC',
  },
  {
    bg: 'bg-orange-950/70',
    border: 'border-orange-500/30 group-hover:border-orange-400/60',
    text: 'text-orange-400',
    gradient: 'from-orange-900/40 via-[#0D1C26] to-[#0A121D]',
    glow: 'shadow-orange-500/10',
    accent: '#FB923C',
  },
]

export const getTeamPalette = (name: string = ''): TeamPalette => {
  let hash = 0
  const normalized = name.toLowerCase().trim()
  for (let i = 0; i < normalized.length; i++) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % PALETTES.length
  return PALETTES[index]
}

const sizeStyles = {
  xs: {
    container: 'w-6 h-6 rounded-md',
    font: 'text-[9px] font-extrabold tracking-tight',
  },
  sm: {
    container: 'w-8 h-8 rounded-lg',
    font: 'text-[11px] font-black tracking-wider',
  },
  md: {
    container: 'w-10 h-10 rounded-xl',
    font: 'text-xs font-black tracking-wider',
  },
  lg: {
    container: 'w-12 h-12 rounded-xl',
    font: 'text-sm font-black tracking-widest',
  },
  xl: {
    container: 'w-16 h-16 rounded-2xl',
    font: 'text-lg font-black tracking-widest',
  },
  '2xl': {
    container: 'w-24 h-24 rounded-3xl',
    font: 'text-2xl font-black tracking-widest',
  },
}

export const TeamLogo: React.FC<TeamLogoProps> = ({
  teamId,
  name = 'Equipo',
  logoUrl,
  logoVariants,
  size = 'md',
  className = '',
  style,
  disableHoverZoom = false,
  variant = 'badge',
}) => {
  const initials = getTeamInitials(name)
  const palette = getTeamPalette(name)
  const currentSize = sizeStyles[size] || sizeStyles.md

  const effectiveLogoUrl = resolveTeamLogoUrl({
    size,
    variant,
    logoUrl,
    logoVariants,
    teamId,
    name,
  })
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [effectiveLogoUrl])

  const hasImage = Boolean(effectiveLogoUrl) && !imgError

  if (variant === 'watermark') {
    if (hasImage) {
      return (
        <img
          src={effectiveLogoUrl!}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className={`pointer-events-none select-none object-contain ${currentSize.container} ${className}`}
        />
      )
    }

    return (
      <div
        className={`pointer-events-none select-none flex items-center justify-center font-black tracking-widest uppercase text-white/5 font-mono ${currentSize.container} ${className}`}
        aria-hidden="true"
      >
        <span className="scale-125 transform">{initials}</span>
      </div>
    )
  }

  if (variant === 'flat') {
    if (hasImage) {
      return (
        <img
          src={effectiveLogoUrl!}
          alt={name}
          title={name}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className={`inline-block object-contain select-none shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] ${
            disableHoverZoom ? '' : 'transition-transform duration-200 group-hover:scale-105'
          } ${currentSize.container} ${className}`}
        />
      )
    }

    return (
      <div
        className={`inline-flex items-center justify-center select-none font-bold shrink-0 ${palette.bg} ${palette.text} ${currentSize.container} ${currentSize.font} ${className}`}
        title={name}
      >
        {initials}
      </div>
    )
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none shrink-0 overflow-hidden border bg-gradient-to-br ${palette.gradient} ${palette.border} ${palette.text} ${palette.glow} shadow-sm ${
        disableHoverZoom ? '' : 'transition-all duration-200 group-hover:scale-[1.04]'
      } ${currentSize.container} ${currentSize.font} ${className}`}
      style={style}
      title={name}
    >
      {/* Subtle internal shine */}
      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/[0.03] to-white/[0.08] pointer-events-none" />
      {hasImage ? (
        <img
          src={effectiveLogoUrl!}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="relative z-10 w-full h-full object-contain p-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
        />
      ) : (
        <span className="relative z-10 drop-shadow-sm">{initials}</span>
      )}
    </div>
  )
}

export default TeamLogo
