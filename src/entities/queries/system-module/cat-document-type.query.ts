import { catDocumentTypeApi } from '@/entities/apis/system-module/cat-document-type.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.documentTypes
export const catDocumentTypeQueryOptions = createCatalogQueryOptions(catDocumentTypeApi, keys)
export const catDocumentTypeMutationOptions = createCatalogMutationOptions(catDocumentTypeApi, keys, systemMutationKeys.catalogs.documentTypes)
