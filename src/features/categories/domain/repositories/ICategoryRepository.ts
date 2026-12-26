import { Category, CreateCategoryData } from '../entities/Category'

export interface ICategoryRepository {
  getCategories(token: string, leagueId?: number): Promise<Category[]>
  createCategory(data: CreateCategoryData, token: string, leagueId?: number): Promise<Category>
  getCategoryById?(categoryId: number, token: string): Promise<Category>
  getCategoriesByLeague(leagueId: number, token: string): Promise<Category[]>
}
