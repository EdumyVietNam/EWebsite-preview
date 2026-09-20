import { catLevelApi } from '@/entities/apis/system-module/cat-level.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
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
