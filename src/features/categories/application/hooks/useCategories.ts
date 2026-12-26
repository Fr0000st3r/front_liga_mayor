import { useState, useCallback, useMemo, useEffect } from 'react'
import { Category, CreateCategoryData } from '../../domain/entities/Category'
import { ApiCategoryRepository } from '../../infrastructure/repositories/ApiCategoryRepository'
import { GetCategoriesByLeagueUseCase } from '../use-cases/GetCategoriesByLeagueUseCase'
import { CreateCategoryUseCase } from '../use-cases/CreateCategoryUseCase'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

export function useCategories(leagueId?: number) {
  const { session } = useAuth()
  const token = session?.token || ''

  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isCreatingCategory, setIsCreatingCategory] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const repository = useMemo(() => new ApiCategoryRepository(), [])
  const getCategoriesUseCase = useMemo(
    () => new GetCategoriesByLeagueUseCase(repository),
    [repository]
  )
  const createCategoryUseCase = useMemo(
    () => new CreateCategoryUseCase(repository),
    [repository]
  )

  const fetchCategories = useCallback(async () => {
    if (!token) return

    setIsLoading(true)
    setError(null)
    try {
      const data = leagueId
        ? await getCategoriesUseCase.execute(leagueId, token)
        : await getCategoriesUseCase.execute(token)
      setCategories(data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar las categorías.'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [token, leagueId, getCategoriesUseCase])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const createCategory = useCallback(
    async (data: CreateCategoryData): Promise<Category | null> => {
      if (!token) {
        setError('Debes estar autenticado para crear una categoría.')
        return null
      }

      setIsCreatingCategory(true)
      setError(null)
      try {
        const newCategory = leagueId
          ? await createCategoryUseCase.execute(leagueId, data, token)
          : await createCategoryUseCase.execute(data, token)
        setCategories((prev) => [...prev, newCategory])
        return newCategory
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al crear la categoría.'
        setError(msg)
        return null
      } finally {
        setIsCreatingCategory(false)
      }
    },
    [token, leagueId, createCategoryUseCase]
  )

  const clearError = useCallback(() => setError(null), [])

  return {
    categories,
    isLoading,
    isCreatingCategory,
    error,
    createCategory,
    clearError,
    refetchCategories: fetchCategories,
  }
}
