import type { BaseEntity } from '@/shared/types'
import type { ApplicationUser } from './applicationUser.type'

export interface InstructorRequest extends BaseEntity {
  userId: string
  user: ApplicationUser | null
  requestStatus: number
  note: string | null
}
