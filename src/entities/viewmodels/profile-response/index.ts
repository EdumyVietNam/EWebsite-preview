import type { Gender } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement ProfileVM. */
export interface ProfileResponse {
  id: string
  fullName: string
  avatarUrl: string | null
  dateOfBirth: ISODateString | null
  gender: Gender | null
  address: string | null
  provinceId: number | null
  occupationId: number | null
  levelId: number | null
  updatedAt: ISODateString | null
}
