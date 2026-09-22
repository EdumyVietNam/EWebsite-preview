import { catExamCategoryApi } from '@/entities/apis/system-module/cat-exam-category.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.examCategories
export const catExamCategoryQueryOptions = createCatalogQueryOptions(catExamCategoryApi, keys)
export const catExamCategoryMutationOptions = createCatalogMutationOptions(catExamCategoryApi, keys, systemMutationKeys.catalogs.examCategories)
