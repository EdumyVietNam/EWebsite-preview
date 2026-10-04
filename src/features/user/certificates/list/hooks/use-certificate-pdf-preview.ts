import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { certificateMutationOptions } from '@/entities/queries/course-module/certificate.query'
import { ApiError, getApiError } from '@/shared/api/api-error'
import { i18n } from '@/shared/lib/i18n/config'
import { useAuthStore } from '@/shared/stores/auth'

interface PreviewResult {
  requestKey: string
  url: string | null
  error: ApiError | null
  isFrameLoading: boolean
}

export const useCertificatePdfPreview = (certificateId: number, sessionUserId: string) => {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<PreviewResult | null>(null)
  const { mutateAsync, reset } = useMutation(certificateMutationOptions.getMyCourseCertificatePdf())
  const requestKey = `${sessionUserId}:${certificateId}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    let objectUrl: string | null = null
    const isCurrentRequest = () => !controller.signal.aborted
      && useAuthStore.getState().currentUser?.id === sessionUserId
      && useAuthStore.getState().sessionStatus === 'authenticated'

    void mutateAsync({ id: certificateId, signal: controller.signal })
      .then(async (blob) => {
        if (!isCurrentRequest()) return
        if (blob.type.split(';')[0] !== 'application/pdf'
          || await blob.slice(0, 5).text() !== '%PDF-') {
          throw new ApiError({ kind: 'unknown', message: i18n.t('pages.profileCertificates.pdf.failedDescription') })
        }
        if (!isCurrentRequest()) return
        objectUrl = URL.createObjectURL(blob)
        setResult({ requestKey, url: objectUrl, error: null, isFrameLoading: true })
      })
      .catch((cause: unknown) => {
        if (!isCurrentRequest()) return
        const error = getApiError(cause)
        if (error.kind !== 'cancelled') {
          setResult({ requestKey, url: null, error, isFrameLoading: false })
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) reset()
      })

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
      reset()
    }
  }, [certificateId, sessionUserId, requestKey, mutateAsync, reset])

  // A retry never renders the URL/error belonging to the previous request.
  const current = result?.requestKey === requestKey ? result : null
  const onFrameLoad = () => setResult((previous) => previous?.requestKey === requestKey
    ? { ...previous, isFrameLoading: false } : previous)
  const onFrameError = () => {
    if (current?.url) URL.revokeObjectURL(current.url)
    setResult((previous) => previous?.requestKey === requestKey
      ? { requestKey, url: null, isFrameLoading: false,
        error: new ApiError({ kind: 'unknown', message: i18n.t('pages.profileCertificates.pdf.failedDescription') }) }
      : previous)
  }

  return {
    url: current?.url ?? null,
    error: current?.error ?? null,
    isLoading: !current || current.isFrameLoading,
    retry: () => setAttempt((value) => value + 1),
    onFrameLoad,
    onFrameError,
  }
}
