import { catVoucherTypeApi } from '@/entities/apis/system-module/cat-voucher-type.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.voucherTypes
export const catVoucherTypeQueryOptions = createCatalogQueryOptions(catVoucherTypeApi, keys)
export const catVoucherTypeMutationOptions = createCatalogMutationOptions(catVoucherTypeApi, keys, systemMutationKeys.catalogs.voucherTypes)
