import { League } from '../../domain/entities/League'
import { LeagueDto } from '../dtos/LeagueDtos'

export class LeagueMapper {
  static toDomain(dto: LeagueDto): League {
    return {
      id: dto.id,
      name: dto.name,
      slug: dto.slug,
      logoUrl: dto.logo_url,
      ownerId: dto.owner_id,
      isActive: dto.is_active,
      createdAt: dto.created_at,
      updatedAt: dto.updated_at,
    }
  }
}
