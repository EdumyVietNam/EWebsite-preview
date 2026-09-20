import { create } from 'zustand'

export const TOAST_DURATION_MS = 2_000
export const TOAST_EXIT_ANIMATION_MS = 220
export const MAX_VISIBLE_TOASTS = 3

export interface ToastItem {
  id: string
  message: string
  status: 'visible' | 'exiting'
  type: 'error' | 'success'
}

interface ToastRuntime {
  remainingMs: number
  startedAt: number
  timeoutId: ReturnType<typeof setTimeout> | null
}

interface ToastState {
  toasts: ToastItem[]
  show: (type: ToastItem['type'], message: string) => string
  dismiss: (id: string) => void
  pause: (id: string) => void
  resume: (id: string) => void
}

const toastRuntimes = new Map<string, ToastRuntime>()
const toastExitTimers = new Map<string, ReturnType<typeof setTimeout>>()
let nextToastId = 0

const clearToastTimer = (id: string) => {
  const runtime = toastRuntimes.get(id)
  if (runtime?.timeoutId) clearTimeout(runtime.timeoutId)
}

const removeToastRuntime = (id: string) => {
  clearToastTimer(id)
  toastRuntimes.delete(id)
}

const clearToastResources = (id: string) => {
  removeToastRuntime(id)
  const exitTimer = toastExitTimers.get(id)
  if (exitTimer) clearTimeout(exitTimer)
  toastExitTimers.delete(id)
}

const getNextToastId = () => {
  nextToastId += 1
  return `toast-${nextToastId}`
}

const scheduleDismiss = (id: string, remainingMs: number) => {
  const startedAt = Date.now()
  const timeoutId = setTimeout(() => {
    useToastStore.getState().dismiss(id)
  }, remainingMs)

  toastRuntimes.set(id, { remainingMs, startedAt, timeoutId })
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (type, message) => {
    const id = getNextToastId()
    const toast: ToastItem = {
      id,
      message,
      status: 'visible',
      type,
    }
    const currentToasts = get().toasts
    const overflowCount = Math.max(
      0,
      currentToasts.length + 1 - MAX_VISIBLE_TOASTS,
    )

    currentToasts
      .slice(0, overflowCount)
      .forEach(({ id: overflowId }) => clearToastResources(overflowId))

    set({
      toasts: [...currentToasts.slice(overflowCount), toast],
    })
    scheduleDismiss(id, TOAST_DURATION_MS)
    return id
  },
  dismiss: (id) => {
    const currentToast = get().toasts.find((item) => item.id === id)
    if (!currentToast || currentToast.status === 'exiting') return

    removeToastRuntime(id)
    set((state) => ({
      toasts: state.toasts.map((item) =>
        item.id === id ? { ...item, status: 'exiting' } : item,
      ),
    }))

    const exitTimer = setTimeout(() => {
      toastExitTimers.delete(id)
      set((state) => ({
        toasts: state.toasts.filter((item) => item.id !== id),
      }))
    }, TOAST_EXIT_ANIMATION_MS)
    toastExitTimers.set(id, exitTimer)
  },
  pause: (id) => {
    const runtime = toastRuntimes.get(id)
    if (!runtime?.timeoutId) return

    clearTimeout(runtime.timeoutId)
    toastRuntimes.set(id, {
      remainingMs: Math.max(
        0,
        runtime.remainingMs - (Date.now() - runtime.startedAt),
      ),
      startedAt: runtime.startedAt,
      timeoutId: null,
    })
  },
  resume: (id) => {
    const runtime = toastRuntimes.get(id)
    if (!runtime || runtime.timeoutId) return

    if (runtime.remainingMs <= 0) {
      get().dismiss(id)
      return
    }

    scheduleDismiss(id, runtime.remainingMs)
  },
}))

export const toast = {
  error: (message: string) => useToastStore.getState().show('error', message),
  success: (message: string) => useToastStore.getState().show('success', message),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
} as const
