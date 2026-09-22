import { queryOptions } from '@tanstack/react-query'
import { systemJobApi } from '@/entities/apis/system-module/job.api'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'

const POLL_INTERVAL_MS = 1_500

export const systemJobQueryOptions = {
  trackingProgress: (jobId: string) =>
    queryOptions({
      queryKey: systemQueryKeys.jobProgress(jobId),
      queryFn: ({ signal }) => systemJobApi.trackingProgress(jobId, { signal }),
      enabled: jobId.length > 0,
      retry: false,
      refetchIntervalInBackground: true,
      refetchInterval: (query) => {
        if (!jobId) return false
        const status = query.state.data?.status
        return status === 'Completed' || status === 'Failed'
          ? false
          : POLL_INTERVAL_MS
      },
    }),
} as const
