import type { ApplicationUser } from '@/entities/models'

/** Anonymous response from Authentication UserController.Pagingnation. */
export interface UserPaginationResponse {
  totalRecords: number
  records: ApplicationUser[]
}
