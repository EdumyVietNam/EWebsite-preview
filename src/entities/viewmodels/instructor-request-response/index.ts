import type { Gender, GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'

/** Backend: SystemManagement InstructorRequestVM. */
export interface InstructorRequestResponse {
  id: number
  code: string | null
  name: string | null
  description: string | null
  userId: string
  userFullName: string | null
  userEmail: string | null
  userPhoneNumber: string | null
  userAvatarUrl: string | null
  userDateOfBirth: ISODateString | null
  userGender: Gender | null
  userAddress: string | null
  userProvinceId: number | null
  userOccupationId: number | null
  userLevelId: number | null
  requestStatus: number
  note: string | null
  status: GeneralStatus
  createdAt: ISODateString
  createdBy: string | null
  updatedAt: ISODateString | null
  sortOrder: number | null
  isDefault: boolean | null
}

/** Backend: InstructorRequestGroupedVM. */
export interface InstructorRequestGroupedResponse {
  pending: InstructorRequestResponse[]
  approved: InstructorRequestResponse[]
  denied: InstructorRequestResponse[]
}
