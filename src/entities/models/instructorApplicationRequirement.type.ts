import type { BaseEntity } from '@/shared/types'
import type { UserDocument } from './userDocument.type'

/** Backend: CAT_InstructorApplicationRequirement. */
export interface InstructorApplicationRequirement extends BaseEntity {
  userDocuments: UserDocument[]
}
