export interface PlayerDto {
  id: number
  team_id: number
  person_id: number
  number: number
  photo?: string | null
  is_active: boolean
  person: {
    id: number
    name: string
    last_name: string
    birth_date?: string | null
  }
  team?: {
    id: number
    name: string
  }
  created_at?: string
}

export interface CreatePlayerResponseDto {
  status: boolean
  message: string
  data: PlayerDto
}

export interface GetPlayersResponseDto {
  status: boolean
  message: string
  data: PlayerDto[]
}

