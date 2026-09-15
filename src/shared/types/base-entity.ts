import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from './iso-date-string'

/** Canonical audit/soft-delete fields inherited by System database models. */
export interface BaseEntity {
  id: number
  code: string | null
  name: string | null
  description: string | null
  isDefault: boolean | null
  sortOrder: number | null
  createdAt: ISODateString
  createdBy: string | null
  updatedAt: ISODateString | null
  status: GeneralStatus
}
