import type { MutationMeta } from '@tanstack/react-query'
import { getApiError } from '@/shared/api'
import { toast } from '@/shared/ui'

export const notifyFormMutationError = (
  error: unknown,
  meta: MutationMeta | undefined,
) => {
  if (!meta?.showErrorToast) return

  const apiError = getApiError(error)
  if (apiError.kind === 'cancelled') return

  toast.error(apiError.message)
}
