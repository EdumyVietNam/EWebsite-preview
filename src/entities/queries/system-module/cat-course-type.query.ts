import { catCourseTypeApi } from '@/entities/apis/system-module/cat-course-type.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.courseTypes
export const catCourseTypeQueryOptions = createCatalogQueryOptions(catCourseTypeApi, keys)
export const catCourseTypeMutationOptions = createCatalogMutationOptions(catCourseTypeApi, keys, systemMutationKeys.catalogs.courseTypes)
