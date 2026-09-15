export interface PagingRequest {
  pageNumber?: number
  pageSize?: number
  sortBy?: string | null
  isDescending?: boolean | null
  keyword?: string | null
}
