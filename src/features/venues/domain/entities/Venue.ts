export interface Venue {
  id: number
  leagueId: number
  address: string
  locationUrl?: string | null
  isActive: boolean
  createdAt?: string
}
