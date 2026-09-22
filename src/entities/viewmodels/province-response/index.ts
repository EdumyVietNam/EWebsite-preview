import type { GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'

/** Backend: SystemManagement CatProvinceVM. */
export interface ProvinceResponse {
  id: number
  name: string
  description: string
  code: string
  createdAt: ISODateString
  createdBy: string
  status: GeneralStatus
  parentId: number | null
  parent: ProvinceResponse | null
  children: ProvinceResponse[] | null
}
