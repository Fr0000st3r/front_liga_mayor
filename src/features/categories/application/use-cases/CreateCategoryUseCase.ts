import { ICategoryRepository } from '../../domain/repositories/ICategoryRepository'
import { Category, CreateCategoryData } from '../../domain/entities/Category'

export class CreateCategoryUseCase {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async execute(
    leagueIdOrData: number | CreateCategoryData,
    dataOrToken: CreateCategoryData | string,
    optionalToken?: string
  ): Promise<Category> {
    let leagueId: number | undefined
    let data: CreateCategoryData
    let token: string

    if (typeof leagueIdOrData === 'number') {
      leagueId = leagueIdOrData
      data = dataOrToken as CreateCategoryData
      token = optionalToken || ''
    } else {
      data = leagueIdOrData
      token = dataOrToken as string
    }

    const trimmedName = data.name ? data.name.trim() : ''
    if (!trimmedName || trimmedName.length < 2) {
      throw new Error('El nombre de la categoría debe tener al menos 2 caracteres.')
    }

    if (
      data.minAge !== undefined &&
      data.minAge !== null &&
      data.maxAge !== undefined &&
      data.maxAge !== null &&
      Number(data.maxAge) < Number(data.minAge)
    ) {
      throw new Error('La edad máxima debe ser mayor o igual a la edad mínima.')
    }

    return this.categoryRepository.createCategory(
      {
        ...data,
        name: trimmedName,
      },
      token,
      leagueId
    )
  }
}
