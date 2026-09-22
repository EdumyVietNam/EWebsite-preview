import type { Gender, GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { RoleResponse } from '../role-response'

/** Backend: Authentication UserVM. */
export interface UserResponse {
  id: string
  userName: string
  email: string
  fullName: string
  avatarUrl: string | null
  address: string | null
  provinceId: number | null
  occupationId: number | null
  googleId: string | null
  dateOfBirth: ISODateString | null
  gender: Gender | null
  status: GeneralStatus
  roles: RoleResponse[]
}
