import { TeamLogoVariants } from '../../domain/entities/Team'

export interface TeamDto {
  id: number
  league_id: number
  name: string
  logo_url?: string | null
  logo_variants?: TeamLogoVariants | null
  dominant_color?: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface GetTeamsResponseDto {
  status: boolean
  message: string
  data: TeamDto[]
}

export interface CreateTeamResponseDto {
  status: boolean
  message: string
  data: TeamDto
}
