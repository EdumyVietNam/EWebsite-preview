import type { UserResponse } from '../user-response'

/** Anonymous paging envelope from Authentication UserController.Pagingnation. */
export interface UserPaginationResponse {
  totalRecords: number
  records: UserResponse[]
}
