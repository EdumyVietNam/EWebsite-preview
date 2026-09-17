import { AxiosError } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notifyFormMutationError } from '@/app/providers/mutation-error-toast'
import { toast } from '@/shared/ui'
import { useToastStore } from '@/shared/ui/toast/toast-store'

const dismissAllToasts = () => {
  useToastStore
    .getState()
    .toasts.forEach(({ id }) => toast.dismiss(id))
}

describe('form mutation error toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    dismissAllToasts()
    vi.runAllTimers()
    vi.useRealTimers()
  })

  it('shows the normalized backend error for an opted-in form', () => {
    notifyFormMutationError(new Error('Form failed'), {
      showErrorToast: true,
    })

    expect(useToastStore.getState().toasts).toMatchObject([
      { message: 'Form failed', type: 'error' },
    ])
  })

  it('ignores mutations that did not opt in', () => {
    notifyFormMutationError(new Error('Background failure'), undefined)

    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it('ignores cancelled form requests', () => {
    notifyFormMutationError(
      new AxiosError('cancelled', 'ERR_CANCELED'),
      { showErrorToast: true },
    )

    expect(useToastStore.getState().toasts).toHaveLength(0)
  })
})
