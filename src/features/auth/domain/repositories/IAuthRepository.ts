import { AuthSession } from '../entities/AuthSession'
import { LoginCredentials } from '../entities/AuthCredentials'
import { RegisterData } from '../entities/RegisterData'
import { User } from '../entities/User'

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>
  register(data: RegisterData): Promise<User>
  logout(): Promise<void>
  getSavedSession(): AuthSession | null
  saveSession(session: AuthSession): void
  clearSession(): void
}
