export interface League {
  id: number
  name: string
  slug: string
  logoUrl?: string | null
  ownerId: number
  isActive: boolean
  createdAt: string
  updatedAt?: string
}
