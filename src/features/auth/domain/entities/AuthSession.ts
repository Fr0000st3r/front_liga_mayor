import { User } from './User'

export interface AuthSession {
  token: string
  tokenType: string
  user: User
}
