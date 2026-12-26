import { Category } from '../../domain/entities/Category'
import { CategoryDto } from '../dtos/CategoryDtos'

export class CategoryMapper {
  static toDomain(dto: CategoryDto): Category {
    return {
      id: dto.id,
      leagueId: dto.league_id,
      name: dto.name,
      gender: dto.gender,
      minAge: dto.min_age,
      maxAge: dto.max_age,
      description: dto.description,
      isActive: dto.is_active,
      createdAt: dto.created_at,
      updatedAt: dto.updated_at,
    }
  }
}
