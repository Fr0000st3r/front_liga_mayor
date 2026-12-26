import { IAuthRepository } from '../../domain/repositories/IAuthRepository'
import { RegisterData } from '../../domain/entities/RegisterData'
import { User } from '../../domain/entities/User'

export class RegisterUseCase {
  constructor(private readonly authRepository: IAuthRepository) {}

  async execute(data: RegisterData): Promise<User> {
    const name = data.name.trim()
    const email = data.email.trim()
    const firstName = data.firstName.trim()
    const lastName = data.lastName.trim()
    const password = data.password
    const passwordConfirmation = data.passwordConfirmation

    if (!name || !email || !firstName || !lastName || !password || !passwordConfirmation) {
      throw new Error('Todos los campos son obligatorios.')
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      throw new Error('Ingresa un correo electrónico válido.')
    }

    if (password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres.')
    }

    if (password !== passwordConfirmation) {
      throw new Error('La confirmación de contraseña no coincide.')
    }

    return await this.authRepository.register({
      name,
      email,
      firstName,
      lastName,
      password,
      passwordConfirmation,
    })
  }
}
