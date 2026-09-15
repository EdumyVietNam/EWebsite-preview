import { catNotificationTypeApi } from '@/entities/apis/system-module/cat-notification-type.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.notificationTypes
export const catNotificationTypeQueryOptions = createCatalogQueryOptions(catNotificationTypeApi, keys)
export const catNotificationTypeMutationOptions = createCatalogMutationOptions(catNotificationTypeApi, keys, systemMutationKeys.catalogs.notificationTypes)
