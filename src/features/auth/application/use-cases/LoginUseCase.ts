import { IAuthRepository } from '../../domain/repositories/IAuthRepository'
import { LoginCredentials } from '../../domain/entities/AuthCredentials'
import { AuthSession } from '../../domain/entities/AuthSession'

export class LoginUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  async execute(credentials: LoginCredentials): Promise<AuthSession> {
    const trimmedIdentifier = credentials.email.trim()
    const trimmedPassword = credentials.password

    const hasIdentifier = Boolean(trimmedIdentifier)
    const hasPassword = Boolean(trimmedPassword)

    // Errores cuando faltan parámetros:
    if (!hasIdentifier && !hasPassword) {
      throw new Error('El usuario o correo electrónico y la contraseña son requeridos.')
    }
    if (!hasIdentifier) {
      throw new Error('El usuario o correo electrónico es requerido.')
    }
    if (!hasPassword) {
      throw new Error('La contraseña es requerida.')
    }

    // Validación de seguridad (si contiene '@' valida formato de correo; mínimo 6 caracteres en contraseña)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const isIdentifierValid = trimmedIdentifier.includes('@')
      ? emailRegex.test(trimmedIdentifier)
      : trimmedIdentifier.length >= 1
    const isPasswordValid = trimmedPassword.length >= 6

    if (!isIdentifierValid || !isPasswordValid) {
      throw new Error('Usuario, correo o contraseña incorrectos.')
    }

    return await this.authRepository.login({
      email: trimmedIdentifier,
      password: trimmedPassword,
    })
  }
}
