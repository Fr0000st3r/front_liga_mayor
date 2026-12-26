export interface LeagueDto {
  id: number
  name: string
  slug: string
  logo_url?: string | null
  owner_id: number
  is_active: boolean
  created_at: string
  updated_at?: string
  owner?: {
    id: number
    user_type_id?: number
    name: string
    email: string
    is_active: boolean
    person?: {
      id: number
      user_id: number
      name: string
      last_name: string
    }
  }
}

export interface GetLeaguesResponseDto {
  status: boolean
  message: string
  data: LeagueDto[]
}

export interface CreateLeagueResponseDto {
  status: boolean
  message: string
  data: LeagueDto
}
