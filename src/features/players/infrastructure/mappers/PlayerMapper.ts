import { Player } from '../../domain/entities/Player'
import { PlayerDto } from '../dtos/PlayerDtos'
import { ENV } from '../../../../shared/config/env'

const BACKEND_ORIGIN = ENV.API_BASE_URL.replace(/\/api\/?$/, '')

const resolvePhotoUrl = (photo?: string | null): string | undefined => {
  if (!photo) return undefined
  if (photo.startsWith('http://') || photo.startsWith('https://') || photo.startsWith('data:')) {
    return photo
  }
  return `${BACKEND_ORIGIN}${photo.startsWith('/') ? '' : '/'}${photo}`
}

export class PlayerMapper {
  static toDomain(dto: PlayerDto): Player {
    return {
      id: dto.id,
      teamId: dto.team_id,
      personId: dto.person_id,
      number: dto.number,
      name: dto.person?.name || '',
      lastName: dto.person?.last_name || '',
      birthDate: dto.person?.birth_date || undefined,
      photoUrl: resolvePhotoUrl(dto.photo),
      isActive: dto.is_active,
      createdAt: dto.created_at,
    }
  }
}
