import type { BaseEntity } from '@/shared/types/base-entity'
import type { Resource } from './resource.type'

/** Backend: CAT_DocumentType. */
export interface DocumentType extends BaseEntity {
  resources: Resource[]
}
