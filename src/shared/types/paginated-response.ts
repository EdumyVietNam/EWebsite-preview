import type { PagingResponse } from './paging-response'

/** @deprecated Use PagingResponse, matching the backend wire contract. */
export type PaginatedResponse<T> = PagingResponse<T>
