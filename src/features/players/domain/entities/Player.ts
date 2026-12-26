export interface Player {
  id: number
  teamId: number
  personId?: number
  number: number
  name: string
  lastName: string
  birthDate?: string
  photoUrl?: string
  isActive: boolean
  createdAt?: string
}

export interface CreatePlayerData {
  name: string
  lastName: string
  number: number
  teamId: number
  birthDate?: string
  photo?: File
}

export interface UpdatePlayerData {
  name?: string
  lastName?: string
  number?: number
  birthDate?: string
  photo?: File
}
