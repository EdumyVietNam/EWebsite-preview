import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MAX_VISIBLE_TOASTS,
  TOAST_DURATION_MS,
  TOAST_EXIT_ANIMATION_MS,
  toast,
  useToastStore,
} from '../toast-store'

const dismissAllToasts = () => {
  useToastStore
    .getState()
    .toasts.forEach(({ id }) => useToastStore.getState().dismiss(id))
}

describe('toast store', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    dismissAllToasts()
    vi.runAllTimers()
    vi.useRealTimers()
  })

  it('starts the exit transition after two seconds, then removes the toast', () => {
    toast.error('Backend error')

    vi.advanceTimersByTime(TOAST_DURATION_MS - 1)
    expect(useToastStore.getState().toasts).toHaveLength(1)

    vi.advanceTimersByTime(1)
    expect(useToastStore.getState().toasts).toMatchObject([
      { status: 'exiting' },
    ])

    vi.advanceTimersByTime(TOAST_EXIT_ANIMATION_MS)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it('pauses and resumes using the remaining duration', () => {
    const id = toast.error('Backend error')

    vi.advanceTimersByTime(750)
    useToastStore.getState().pause(id)
    vi.advanceTimersByTime(TOAST_DURATION_MS)
    expect(useToastStore.getState().toasts).toHaveLength(1)

    useToastStore.getState().resume(id)
    vi.advanceTimersByTime(1_249)
    expect(useToastStore.getState().toasts).toHaveLength(1)

    vi.advanceTimersByTime(1)
    expect(useToastStore.getState().toasts).toMatchObject([
      { status: 'exiting' },
    ])

    vi.advanceTimersByTime(TOAST_EXIT_ANIMATION_MS)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it('keeps the three newest toasts in top-to-bottom order', () => {
    const ids = ['First', 'Second', 'Third', 'Fourth'].map(toast.error)

    expect(useToastStore.getState().toasts.map(({ id }) => id)).toEqual(
      ids.slice(-MAX_VISIBLE_TOASTS),
    )
    expect(useToastStore.getState().toasts.map(({ message }) => message)).toEqual(
      ['Second', 'Third', 'Fourth'],
    )
  })

  it('plays the exit transition when dismissed manually', () => {
    const id = toast.error('Backend error')

    toast.dismiss(id)

    expect(useToastStore.getState().toasts).toMatchObject([
      { id, status: 'exiting' },
    ])

    vi.advanceTimersByTime(TOAST_EXIT_ANIMATION_MS)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })
})
