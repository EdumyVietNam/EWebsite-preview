import { catLevelApi } from '@/entities/apis/system-module/cat-level.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import {
  createCatalogMutationOptions,
  createCatalogQueryOptions,
} from './catalog-query-options'

const keys = systemQueryKeys.catalogs.levels

export const catLevelQueryOptions = createCatalogQueryOptions(catLevelApi, keys)

export const catLevelMutationOptions = createCatalogMutationOptions(
  catLevelApi,
  keys,
  systemMutationKeys.catalogs.levels,
)
