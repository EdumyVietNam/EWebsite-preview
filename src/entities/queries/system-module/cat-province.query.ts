import { catProvinceApi } from '@/entities/apis/system-module/cat-province.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.provinces
export const catProvinceQueryOptions = createCatalogQueryOptions(catProvinceApi, keys)
export const catProvinceMutationOptions = createCatalogMutationOptions(catProvinceApi, keys, systemMutationKeys.catalogs.provinces)
