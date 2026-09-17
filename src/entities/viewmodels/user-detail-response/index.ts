import type { Gender, GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'

/** Backend: Authentication UserDetailVM. */
export interface UserDetailResponse {
  id: string
  userName: string
  email: string
  emailConfirmed: boolean
  phoneNumber: string | null
  phoneNumberConfirmed: boolean
  fullName: string
  avatarUrl: string | null
  dateOfBirth: ISODateString | null
  gender: Gender | null
  address: string | null
  provinceId: number | null
  roles: string[]
  status: GeneralStatus
  isGoogleLinked: boolean
  twoFactorEnabled: boolean
  lockoutEnabled: boolean
  lockoutEnd: ISODateString | null
  lastLoginAt: ISODateString | null
  createdAt: ISODateString
  updatedAt: ISODateString | null
}
