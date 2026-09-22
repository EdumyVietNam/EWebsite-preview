import { catInstructorApplicationRequirementApi } from '@/entities/apis/system-module/cat-instructor-application-requirement.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.instructorApplicationRequirements
export const catInstructorApplicationRequirementQueryOptions = createCatalogQueryOptions(catInstructorApplicationRequirementApi, keys)
export const catInstructorApplicationRequirementMutationOptions = createCatalogMutationOptions(catInstructorApplicationRequirementApi, keys, systemMutationKeys.catalogs.instructorApplicationRequirements)
