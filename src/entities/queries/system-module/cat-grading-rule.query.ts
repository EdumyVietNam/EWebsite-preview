import { catGradingRuleApi } from '@/entities/apis/system-module/cat-grading-rule.api'
import { systemMutationKeys, systemQueryKeys } from '@/shared/api'
import { createCatalogMutationOptions, createCatalogQueryOptions } from './catalog-query-options'

const keys = systemQueryKeys.catalogs.gradingRules
export const catGradingRuleQueryOptions = createCatalogQueryOptions(catGradingRuleApi, keys)
export const catGradingRuleMutationOptions = createCatalogMutationOptions(catGradingRuleApi, keys, systemMutationKeys.catalogs.gradingRules)
