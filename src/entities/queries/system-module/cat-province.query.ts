import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { catProvinceApi } from '@/entities/apis/system-module/cat-province.api'
import { invalidateKeys } from '@/entities/queries/shared'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.provinces
export const catProvinceQueryOptions = createCatalogQueryOptions(catProvinceApi, keys)
const catalogMutationOptions = createCatalogMutationOptions(
  catProvinceApi,
  keys,
  systemMutationKeys.catalogs.provinces,
)

export const catProvinceMutationOptions = {
  ...catalogMutationOptions,
  seed: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.catalogs.provinces.seed(),
    mutationFn: () => catProvinceApi.seed(),
    meta: { showErrorToast: true },
    onSuccess: () => invalidateKeys(queryClient, keys.all),
  }),
} as const
