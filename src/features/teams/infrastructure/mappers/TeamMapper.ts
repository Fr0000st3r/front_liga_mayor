import { Team } from '../../domain/entities/Team'
import { TeamDto } from '../dtos/TeamDtos'

export class TeamMapper {
  static toDomain(dto: TeamDto): Team {
    return {
      id: dto.id,
      leagueId: dto.league_id,
      name: dto.name,
      logoUrl: dto.logo_url,
      logoVariants: dto.logo_variants ?? null,
      dominantColor: dto.dominant_color ?? null,
      isActive: dto.is_active,
      createdAt: dto.created_at,
    }
  }
}
