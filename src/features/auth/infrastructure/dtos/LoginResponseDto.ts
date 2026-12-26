export interface LoginResponseDto {
  status: boolean
  message: string
  data: {
    token: string
    token_type: string
    user: {
      id: number
      name: string
      email: string
      first_name?: string
      last_name?: string
      is_active: boolean
    }
  }
}
