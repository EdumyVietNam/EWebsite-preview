/** Response envelope produced by ReturnResponseAttribute in all four modules. */
export interface ApiResponse<T> {
  success: boolean
  error: string
  data: T
}
