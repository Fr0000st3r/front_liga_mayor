import { ENV } from '../../../../shared/config/env'
import { ICategoryRepository } from '../../domain/repositories/ICategoryRepository'
import { Category, CreateCategoryData } from '../../domain/entities/Category'
import {
  CategoriesApiResponse,
  SingleCategoryApiResponse,
  CreateCategoryPayload,
} from '../dtos/CategoryDtos'
import { CategoryMapper } from '../mappers/CategoryMapper'

export class ApiCategoryRepository implements ICategoryRepository {
  private readonly baseUrl = ENV.API_BASE_URL

  async getCategories(token: string, leagueId?: number): Promise<Category[]> {
    const url = leagueId
      ? `${this.baseUrl}/leagues/${leagueId}/categories`
      : `${this.baseUrl}/categories`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })

    const result: CategoriesApiResponse = await response.json().catch(() => null)

    if (!response.ok || !result?.status) {
      throw new Error(result?.message || 'Error al obtener las categorías')
    }

    return (result.data || []).map(CategoryMapper.toDomain)
  }

  async getCategoriesByLeague(leagueId: number, token: string): Promise<Category[]> {
    return this.getCategories(token, leagueId)
  }

  async getCategoryById(categoryId: number, token: string): Promise<Category> {
    const response = await fetch(`${this.baseUrl}/categories/${categoryId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })

    const result: SingleCategoryApiResponse = await response.json().catch(() => null)

    if (!response.ok || !result?.status) {
      throw new Error(result?.message || 'Error al obtener el detalle de la categoría')
    }

    return CategoryMapper.toDomain(result.data)
  }

  async createCategory(
    data: CreateCategoryData,
    token: string,
    leagueId?: number
  ): Promise<Category> {
    const payload: CreateCategoryPayload = {
      name: data.name,
      gender: data.gender || null,
      min_age:
        data.minAge !== undefined && data.minAge !== null && !isNaN(Number(data.minAge))
          ? Number(data.minAge)
          : null,
      max_age:
        data.maxAge !== undefined && data.maxAge !== null && !isNaN(Number(data.maxAge))
          ? Number(data.maxAge)
          : null,
      description: data.description || null,
    }

    const url = leagueId
      ? `${this.baseUrl}/leagues/${leagueId}/categories`
      : `${this.baseUrl}/categories`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })

    const result: SingleCategoryApiResponse = await response.json().catch(() => null)

    if (!response.ok || !result?.status) {
      throw new Error(result?.message || 'Error al crear la categoría')
    }

    return CategoryMapper.toDomain(result.data)
  }
}
