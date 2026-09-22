import type { BaseEntity } from '@/shared/types/base-entity'

/** Backend: CAT_GradingRule. */
export interface GradingRule extends BaseEntity {
  minScore: number
  maxScore: number
  isPass: boolean
}
