export interface RegisterResponseDto {
  status: boolean
  message: string
  data: {
    id: number
    name: string
    email: string
    first_name: string
    last_name: string
    is_active: boolean
    created_at?: string
  }
}
