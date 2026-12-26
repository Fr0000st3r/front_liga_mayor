export interface Category {
  id: number
  leagueId: number
  name: string
  gender?: string
  minAge?: number
  maxAge?: number
  description?: string
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface CreateCategoryData {
  name: string
  gender?: string | null
  minAge?: number | null
  maxAge?: number | null
  description?: string | null
}
