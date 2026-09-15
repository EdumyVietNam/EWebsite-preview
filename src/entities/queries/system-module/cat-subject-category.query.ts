import { catSubjectCategoryApi } from '@/entities/apis/system-module/cat-subject-category.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.subjectCategories
export const catSubjectCategoryQueryOptions = createCatalogQueryOptions(catSubjectCategoryApi, keys)
export const catSubjectCategoryMutationOptions = createCatalogMutationOptions(catSubjectCategoryApi, keys, systemMutationKeys.catalogs.subjectCategories)
