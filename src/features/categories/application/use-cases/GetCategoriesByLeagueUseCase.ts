import { ICategoryRepository } from '../../domain/repositories/ICategoryRepository'
import { Category } from '../../domain/entities/Category'

export class GetCategoriesByLeagueUseCase {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async execute(leagueIdOrToken: number | string, optionalToken?: string): Promise<Category[]> {
    if (typeof leagueIdOrToken === 'number') {
      const token = optionalToken || ''
      return this.categoryRepository.getCategories(token, leagueIdOrToken)
    }
    const token = leagueIdOrToken
    return this.categoryRepository.getCategories(token)
  }
}
