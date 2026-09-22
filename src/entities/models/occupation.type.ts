import type { BaseEntity } from '@/shared/types/base-entity'

/** Backend: CAT_Occupation. */
export interface Occupation extends BaseEntity {
  parentId: number | null
  parent: Occupation | null
  children: Occupation[]
}
