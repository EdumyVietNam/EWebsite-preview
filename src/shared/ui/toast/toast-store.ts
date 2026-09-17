import { create } from 'zustand'

export const TOAST_DURATION_MS = 2_000
export const MAX_VISIBLE_TOASTS = 3

export interface ToastItem {
  id: string
  message: string
  type: 'error'
}

interface ToastRuntime {
  remainingMs: number
  startedAt: number
  timeoutId: ReturnType<typeof setTimeout> | null
}

interface ToastState {
  toasts: ToastItem[]
  showError: (message: string) => string
  dismiss: (id: string) => void
  pause: (id: string) => void
  resume: (id: string) => void
}

const toastRuntimes = new Map<string, ToastRuntime>()
let nextToastId = 0

const clearToastTimer = (id: string) => {
  const runtime = toastRuntimes.get(id)
  if (runtime?.timeoutId) clearTimeout(runtime.timeoutId)
}

const removeToastRuntime = (id: string) => {
  clearToastTimer(id)
  toastRuntimes.delete(id)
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
  showError: (message) => {
    const id = getNextToastId()
    const toast: ToastItem = { id, message, type: 'error' }
    const currentToasts = get().toasts
    const overflowCount = Math.max(
      0,
      currentToasts.length + 1 - MAX_VISIBLE_TOASTS,
    )

    currentToasts
      .slice(0, overflowCount)
      .forEach(({ id: overflowId }) => removeToastRuntime(overflowId))

    set({
      toasts: [...currentToasts.slice(overflowCount), toast],
    })
    scheduleDismiss(id, TOAST_DURATION_MS)
    return id
  },
  dismiss: (id) => {
    removeToastRuntime(id)
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }))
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
  error: (message: string) => useToastStore.getState().showError(message),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
} as const
