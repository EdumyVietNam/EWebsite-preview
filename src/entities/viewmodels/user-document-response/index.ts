import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement UserDocumentVM. */
export interface UserDocumentResponse {
  id: number
  userId: string
  applicationTypeId: number
  applicationTypeName: string | null
  fileName: string | null
  fileUrl: string | null
  fileViewUrl: string | null
  uploadedAt: ISODateString
  status: GeneralStatus
}
