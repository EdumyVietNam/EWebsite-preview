import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { jobQueryOptions } from '@/entities/queries/course-module/job.query'

interface UseCourseJobTrackerOptions {
  jobId: string
  onCompleted: () => void | Promise<void>
  onFailed: (message: string | null) => void
  onTrackingError: (error: unknown) => void
}

export const useCourseJobTracker = ({
  jobId,
  onCompleted,
  onFailed,
  onTrackingError,
}: UseCourseJobTrackerOptions) => {
  const completedRef = useRef(onCompleted)
  const failedRef = useRef(onFailed)
  const trackingErrorRef = useRef(onTrackingError)
  const handledJobIdRef = useRef('')
  const query = useQuery(jobQueryOptions.trackingProgress(jobId))

  useEffect(() => {
    completedRef.current = onCompleted
    failedRef.current = onFailed
    trackingErrorRef.current = onTrackingError
  }, [onCompleted, onFailed, onTrackingError])

  useEffect(() => {
    if (!jobId) handledJobIdRef.current = ''
  }, [jobId])

  useEffect(() => {
    if (!jobId || handledJobIdRef.current === jobId) return

    if (query.isError) {
      handledJobIdRef.current = jobId
      trackingErrorRef.current(query.error)
      return
    }

    const progress = query.data
    if (!progress || progress.jobId !== jobId) return

    if (progress.status === 'Completed') {
      handledJobIdRef.current = jobId
      void Promise.resolve(completedRef.current()).catch((error: unknown) => {
        trackingErrorRef.current(error)
      })
      return
    }

    if (progress.status === 'Failed') {
      handledJobIdRef.current = jobId
      failedRef.current(progress.error)
    }
  }, [jobId, query.data, query.error, query.isError])

  const status = query.data?.jobId === jobId ? query.data.status : undefined

  return {
    progress: query.data,
    isTracking:
      jobId.length > 0 &&
      !query.isError &&
      status !== 'Completed' &&
      status !== 'Failed',
  }
}
