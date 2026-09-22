import type { Gender, GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { InstructorApplicationRequirementResponse } from '../instructor-application-requirement-response'
import type { LevelResponse } from '../level-response'
import type { OccupationResponse } from '../occupation-response'
import type { ProvinceResponse } from '../province-response'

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

/** Backend: SystemManagement InstructorRequestDocumentVM. */
export interface InstructorRequestDocumentResponse {
  id: number
  userId: string
  applicationTypeId: number
  applicationType: InstructorApplicationRequirementResponse | null
  fileName: string | null
  fileUrl: string | null
  uploadedAt: ISODateString
  status: GeneralStatus
}

/** Backend: SystemManagement InstructorRequestUserVM. */
export interface InstructorRequestUserResponse {
  id: string
  fullName: string | null
  email: string | null
  phoneNumber: string | null
  avatarUrl: string | null
  dateOfBirth: ISODateString | null
  gender: Gender | null
  address: string | null
  lastLoginAt: ISODateString | null
  createdAt: ISODateString
  updatedAt: ISODateString | null
  status: GeneralStatus
  provinceId: number | null
  province: ProvinceResponse | null
  occupationId: number | null
  occupation: OccupationResponse | null
  levelId: number | null
  level: LevelResponse | null
  documents: InstructorRequestDocumentResponse[]
}

/** Backend: SystemManagement InstructorRequestPaginationVM. */
export interface InstructorRequestPaginationResponse
  extends InstructorRequestResponse {
  user: InstructorRequestUserResponse | null
}

/** Backend: InstructorRequestGroupedVM. */
export interface InstructorRequestGroupedResponse {
  pending: InstructorRequestResponse[]
  approved: InstructorRequestResponse[]
  denied: InstructorRequestResponse[]
}
