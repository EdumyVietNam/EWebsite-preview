import { catInstructorApplicationRequirementApi } from '@/entities/apis/system-module/cat-instructor-application-requirement.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.instructorApplicationRequirements
export const catInstructorApplicationRequirementQueryOptions = createCatalogQueryOptions(catInstructorApplicationRequirementApi, keys)
export const catInstructorApplicationRequirementMutationOptions = createCatalogMutationOptions(catInstructorApplicationRequirementApi, keys, systemMutationKeys.catalogs.instructorApplicationRequirements)
