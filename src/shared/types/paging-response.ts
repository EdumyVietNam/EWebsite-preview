export interface PagingResponse<T> {
  pageNumber: number
  totalRecords: number
  records: T[] | null
}
