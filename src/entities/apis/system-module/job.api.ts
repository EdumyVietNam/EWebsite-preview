import type { SystemJobProgressResponse } from '@/entities/viewmodels'
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
} from '@/shared/api'

const request = createApiRequester(systemApiClient)
const path = '/api/v2/Job'

export const systemJobApi = {
  trackingProgress: (jobId: string, options?: ApiCallOptions) =>
    request<SystemJobProgressResponse>({
      method: 'GET',
      url: buildEndpoint(`${path}/TrackingProgress/:jobId`, { jobId }),
      signal: options?.signal,
    }),
} as const
