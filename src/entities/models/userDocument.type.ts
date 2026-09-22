import type { BaseEntity } from '@/shared/types/base-entity'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'
import type { InstructorApplicationRequirement } from './instructorApplicationRequirement.type'

export interface UserDocument extends BaseEntity {
  userId: string
  user: ApplicationUser | null
  applicationTypeId: number
  applicationType: InstructorApplicationRequirement | null
  fileUrl: string | null
  fileName: string | null
  uploadedAt: ISODateString
}
