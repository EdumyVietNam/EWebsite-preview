import { catExamCategoryApi } from '@/entities/apis/system-module/cat-exam-category.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.examCategories
export const catExamCategoryQueryOptions = createCatalogQueryOptions(catExamCategoryApi, keys)
export const catExamCategoryMutationOptions = createCatalogMutationOptions(catExamCategoryApi, keys, systemMutationKeys.catalogs.examCategories)
