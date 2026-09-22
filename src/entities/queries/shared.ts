import type { QueryClient, QueryKey } from '@tanstack/react-query'
import type { ApiCallOptions, UploadApiCallOptions } from '@/shared/api/options'

export interface IdPayload<TPayload> {
  id: number
  payload: TPayload
}

export interface AttemptPayload<TPayload> {
  attemptId: number
  payload: TPayload
}

export type UploadMutationVariables<TInput> = TInput & UploadApiCallOptions

export interface FileUploadMutationVariables extends UploadApiCallOptions {
  file: File
}

export interface ApiMutationVariables<TInput> extends ApiCallOptions {
  input: TInput
}

export const invalidateKeys = (
  queryClient: QueryClient,
  ...queryKeys: QueryKey[]
) =>
  Promise.all(
    queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
