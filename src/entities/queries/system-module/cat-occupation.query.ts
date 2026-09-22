import { catOccupationApi } from '@/entities/apis/system-module/cat-occupation.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import {
  createCatalogMutationOptions,
  createCatalogQueryOptions,
} from './catalog-query-options'

const keys = systemQueryKeys.catalogs.occupations

export const catOccupationQueryOptions =
  createCatalogQueryOptions(catOccupationApi, keys)

export const catOccupationMutationOptions = createCatalogMutationOptions(
  catOccupationApi,
  keys,
  systemMutationKeys.catalogs.occupations,
)
