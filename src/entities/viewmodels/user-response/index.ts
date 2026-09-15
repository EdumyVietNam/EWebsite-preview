import type { Gender } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'

/** Backend: Authentication UserVM. */
export interface UserResponse {
  id: string
  userName: string
  email: string
  fullName: string
  avatarUrl: string | null
  dateOfBirth: ISODateString | null
  gender: Gender | null
}
