import { Venue } from '../../domain/entities/Venue'
import { VenueDto } from '../dtos/VenueDtos'

export class VenueMapper {
  static toDomain(dto: VenueDto): Venue {
    return {
      id: dto.id,
      leagueId: dto.league_id,
      address: dto.address,
      locationUrl: dto.location_url,
      isActive: dto.is_active,
      createdAt: dto.created_at,
    }
  }
}
