import type { ComponentProps } from 'react'
import { Modal as AntModal, type ModalProps as AntModalProps } from 'antd'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import styles from './dialog.module.scss'

export type DialogProps = AntModalProps

export const DialogActions = ({ className, ...props }: ComponentProps<'div'>) => (
  <div {...props} className={[styles.actions, className].filter(Boolean).join(' ')} />
)

/** Controlled AntD Modal with project typography and localized default actions. */
export const Dialog = ({
  rootClassName,
  okText,
  cancelText,
  centered = true,
  ...props
}: DialogProps) => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common })

  return (
    <AntModal
      {...props}
      centered={centered}
      rootClassName={[styles.dialog, rootClassName].filter(Boolean).join(' ')}
      okText={okText ?? t('components.dialog.confirm')}
      cancelText={cancelText ?? t('components.dialog.cancel')}
    />
  )
}
