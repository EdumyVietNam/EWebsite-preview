import { catDocumentTypeApi } from '@/entities/apis/system-module/cat-document-type.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.documentTypes
export const catDocumentTypeQueryOptions = createCatalogQueryOptions(catDocumentTypeApi, keys)
export const catDocumentTypeMutationOptions = createCatalogMutationOptions(catDocumentTypeApi, keys, systemMutationKeys.catalogs.documentTypes)
