import { catTagApi } from '@/entities/apis/system-module/cat-tag.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.tags
export const catTagQueryOptions = createCatalogQueryOptions(catTagApi, keys)
export const catTagMutationOptions = createCatalogMutationOptions(catTagApi, keys, systemMutationKeys.catalogs.tags)
