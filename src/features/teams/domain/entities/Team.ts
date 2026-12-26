export type TeamLogoVariants = Partial<Record<'64' | '128' | '256' | '512', string>>

export interface Team {
  id: number
  leagueId: number
  name: string
  logoUrl?: string | null
  logoVariants?: TeamLogoVariants | null
  dominantColor?: string | null
  isActive: boolean
  createdAt?: string
}
