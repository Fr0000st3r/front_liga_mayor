export interface VenueDto {
  id: number
  league_id: number
  address: string
  location_url?: string | null
  is_active: boolean
  created_at?: string
}

export interface CreateVenueResponseDto {
  status: boolean
  message: string
  data: VenueDto
}
