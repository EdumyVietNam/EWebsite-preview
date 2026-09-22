import { catNotificationTypeApi } from '@/entities/apis/system-module/cat-notification-type.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.notificationTypes
export const catNotificationTypeQueryOptions = createCatalogQueryOptions(catNotificationTypeApi, keys)
export const catNotificationTypeMutationOptions = createCatalogMutationOptions(catNotificationTypeApi, keys, systemMutationKeys.catalogs.notificationTypes)
