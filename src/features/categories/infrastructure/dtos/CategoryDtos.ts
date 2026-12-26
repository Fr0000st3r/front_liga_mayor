export interface CategoryDto {
  id: number
  league_id: number
  name: string
  gender?: string
  min_age?: number
  max_age?: number
  description?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface CategoriesApiResponse {
  status: boolean
  message: string
  data: CategoryDto[]
}

export interface SingleCategoryApiResponse {
  status: boolean
  message: string
  data: CategoryDto
}

export interface CreateCategoryPayload {
  name: string
  gender?: string | null
  min_age?: number | null
  max_age?: number | null
  description?: string | null
}
