import type { SystemJobProgressResponse } from '@/entities/viewmodels/system-job-progress-response'
import { buildEndpoint } from '@/shared/api/endpoints'
import { createApiRequester } from '@/shared/api/request'
import { systemApiClient } from '@/shared/api/axios'
import { type ApiCallOptions } from '@/shared/api/options'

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
