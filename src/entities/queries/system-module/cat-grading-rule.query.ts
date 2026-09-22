import { catGradingRuleApi } from '@/entities/apis/system-module/cat-grading-rule.api'
import { systemMutationKeys } from '@/shared/api/query-keys/system-mutation-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.gradingRules
export const catGradingRuleQueryOptions = createCatalogQueryOptions(catGradingRuleApi, keys)
export const catGradingRuleMutationOptions = createCatalogMutationOptions(catGradingRuleApi, keys, systemMutationKeys.catalogs.gradingRules)
