import { AuthSession } from '../../domain/entities/AuthSession'
import { LoginResponseDto } from '../dtos/LoginResponseDto'

export class AuthMapper {
  static toDomain(dto: LoginResponseDto): AuthSession {
    return {
      token: dto.data.token,
      tokenType: dto.data.token_type,
      user: {
        id: dto.data.user.id,
        name: dto.data.user.name,
        email: dto.data.user.email,
        firstName: dto.data.user.first_name,
        lastName: dto.data.user.last_name,
        isActive: dto.data.user.is_active,
      },
    }
  }
}
