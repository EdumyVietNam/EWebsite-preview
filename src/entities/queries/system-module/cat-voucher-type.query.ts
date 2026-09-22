import { catVoucherTypeApi } from '@/entities/apis/system-module/cat-voucher-type.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.voucherTypes
export const catVoucherTypeQueryOptions = createCatalogQueryOptions(catVoucherTypeApi, keys)
export const catVoucherTypeMutationOptions = createCatalogMutationOptions(catVoucherTypeApi, keys, systemMutationKeys.catalogs.voucherTypes)
