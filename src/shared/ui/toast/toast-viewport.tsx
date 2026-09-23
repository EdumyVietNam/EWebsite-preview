import type { CSSProperties } from 'react'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { CircleCheckIcon, OctagonWarningIcon } from '@/shared/icons'
import { TOAST_DURATION_MS, useToastStore } from './toast-store'
import styles from './toast.module.scss'

const toastDurationStyle = {
  '--toast-duration': `${TOAST_DURATION_MS}ms`,
} as CSSProperties

export const ToastViewport = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.toast,
  })
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)
  const pause = useToastStore((state) => state.pause)
  const resume = useToastStore((state) => state.resume)

  return (
    <div
      aria-atomic="false"
      aria-live="assertive"
      className={styles.viewport}
    >
      {toasts.map((item) => (
        <button
          aria-label={`${item.message}. ${t('dismiss')}`}
          className={`${styles.toast} ${item.type === 'success' ? styles.toastSuccess : ''} ${
            item.status === 'exiting'
              ? styles.toastExiting
              : styles.toastVisible
          }`}
          disabled={item.status === 'exiting'}
          key={item.id}
          style={toastDurationStyle}
          type="button"
          onBlur={() => resume(item.id)}
          onClick={() => dismiss(item.id)}
          onFocus={() => pause(item.id)}
          onMouseEnter={() => pause(item.id)}
          onMouseLeave={() => resume(item.id)}
        >
          <span className={styles.icon}>
            {item.type === 'success' ? (
              <CircleCheckIcon aria-hidden focusable={false} />
            ) : (
              <OctagonWarningIcon aria-hidden focusable={false} />
            )}
          </span>
          <span className={styles.message}>{item.message}</span>
        </button>
      ))}
    </div>
  )
}
