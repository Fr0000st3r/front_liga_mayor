import { IAuthRepository } from '../../domain/repositories/IAuthRepository'
import { AuthSession } from '../../domain/entities/AuthSession'
import { LoginCredentials } from '../../domain/entities/AuthCredentials'
import { RegisterData } from '../../domain/entities/RegisterData'
import { User } from '../../domain/entities/User'
import { LoginResponseDto } from '../dtos/LoginResponseDto'
import { RegisterResponseDto } from '../dtos/RegisterResponseDto'
import { AuthMapper } from '../mappers/AuthMapper'
import { ENV } from '../../../../shared/config/env'

const SESSION_STORAGE_KEY = 'ligamayor_auth_session'

export class ApiAuthRepository implements IAuthRepository {
  private baseUrl: string

  constructor(baseUrl: string = ENV.API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        if (response.status === 401 || response.status === 422) {
          throw new Error(data?.message || 'Usuario, correo o contraseña incorrectos.')
        }
        throw new Error(data?.message || `Error en el servidor (${response.status})`)
      }

      if (!data || !data.data || !data.data.token) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      const session = AuthMapper.toDomain(data as LoginResponseDto)
      this.saveSession(session)
      return session
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor backend en ' + this.baseUrl)
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al iniciar sesión.')
    }
  }

  async register(data: RegisterData): Promise<User> {
    try {
      const payload: Record<string, unknown> = {
        name: data.name,
        email: data.email,
        password: data.password,
        password_confirmation: data.passwordConfirmation,
        first_name: data.firstName,
        last_name: data.lastName,
      }
      if (data.leagueName) {
        payload.league_name = data.leagueName
      }
      if (data.leagueDescription) {
        payload.league_description = data.leagueDescription
      }

      const response = await fetch(`${this.baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        // Si el backend devuelve errores de validación de Laravel (ej: nombre/email duplicado)
        if (responseData?.errors) {
          const firstError = Object.values(responseData.errors).flat()[0]
          if (firstError && typeof firstError === 'string') {
            throw new Error(firstError)
          }
        }
        throw new Error(
          responseData?.message || `Error al procesar el registro (${response.status})`
        )
      }

      if (!responseData || !responseData.data) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.')
      }

      const registered = responseData as RegisterResponseDto
      return {
        id: registered.data.id,
        name: registered.data.name,
        email: registered.data.email,
        firstName: registered.data.first_name,
        lastName: registered.data.last_name,
        isActive: registered.data.is_active,
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('No se pudo conectar con el servidor backend en ' + this.baseUrl)
        }
        throw error
      }
      throw new Error('Ocurrió un error inesperado al registrar el usuario.')
    }
  }

  async logout(): Promise<void> {
    const session = this.getSavedSession()
    if (session?.token) {
      try {
        await fetch(`${this.baseUrl}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `${session.tokenType} ${session.token}`,
          },
        }).catch(() => {
          // Silent catch on network logout if server is unreachable
        })
      } finally {
        this.clearSession()
      }
    } else {
      this.clearSession()
    }
  }

  getSavedSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY)
      if (!raw) return null
      return JSON.parse(raw) as AuthSession
    } catch {
      return null
    }
  }

  saveSession(session: AuthSession): void {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
    } catch (error) {
      console.error('Error saving session in localStorage', error)
    }
  }

  clearSession(): void {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    } catch (error) {
      console.error('Error clearing session in localStorage', error)
    }
  }
}
