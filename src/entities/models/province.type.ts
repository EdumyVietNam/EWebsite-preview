import type { BaseEntity } from '@/shared/types/base-entity'

/** Backend: CAT_Province. */
export interface Province extends BaseEntity {
  parentId: number | null
  parent: Province | null
  children: Province[]
}
