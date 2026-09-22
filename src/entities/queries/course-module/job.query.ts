import { queryOptions } from '@tanstack/react-query'
import { jobApi } from '@/entities/apis/course-module/job.api'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'

const POLL_INTERVAL_MS = 3_000

export const jobQueryOptions = {
  trackingProgress: (jobId: string) =>
    queryOptions({
      queryKey: courseQueryKeys.jobProgress(jobId),
      queryFn: ({ signal }) => jobApi.trackingProgress(jobId, { signal }),
      enabled: jobId.length > 0,
      refetchInterval: (query) => {
        const status = query.state.data?.status
        return status === undefined || status === 'Pending' || status === 'Processing'
          ? POLL_INTERVAL_MS
          : false
      },
    }),
} as const
