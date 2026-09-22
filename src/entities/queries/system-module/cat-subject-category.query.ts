import { catSubjectCategoryApi } from '@/entities/apis/system-module/cat-subject-category.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.subjectCategories
export const catSubjectCategoryQueryOptions = createCatalogQueryOptions(catSubjectCategoryApi, keys)
export const catSubjectCategoryMutationOptions = createCatalogMutationOptions(catSubjectCategoryApi, keys, systemMutationKeys.catalogs.subjectCategories)
