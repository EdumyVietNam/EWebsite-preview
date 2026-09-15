import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'

/** Backend: SystemManagement CatDocumentTypeVM. */
export interface DocumentTypeResponse {
  id: number
  code: string
  name: string
  description: string | null
  status: GeneralStatus
  createdAt: ISODateString
}
