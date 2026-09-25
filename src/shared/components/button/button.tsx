import { forwardRef } from 'react'
import { Button as AntButton, type ButtonProps as AntButtonProps } from 'antd'
import styles from './button.module.scss'

export type ButtonAppearance = 'primary' | 'secondary' | 'outline' | 'icon'
export type ButtonBadgeTone = 'error' | 'accent'

export interface ButtonProps extends AntButtonProps {
  /** EDUMY design variant. Omit to use the native Ant Design appearance. */
  appearance?: ButtonAppearance
  /** Count shown on the icon button. Zero is hidden unless badgeShowZero is true. */
  badgeCount?: number
  badgeTone?: ButtonBadgeTone
  badgeShowZero?: boolean
}

export const Button = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>(function Button(
  {
    appearance,
    badgeCount,
    badgeTone = 'error',
    badgeShowZero = false,
    className,
    children,
    htmlType = 'button',
    ...props
  },
  ref,
) {
  const showBadge =
    appearance === 'icon' &&
    badgeCount !== undefined &&
    Number.isInteger(badgeCount) &&
    badgeCount >= 0 &&
    (badgeCount > 0 || badgeShowZero)

  const appearanceClass = appearance ? styles[appearance] : undefined

  return (
    <AntButton
      {...props}
      ref={ref}
      htmlType={htmlType}
      className={[styles.button, appearanceClass, className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
      {showBadge && (
        <span
          aria-hidden="true"
          className={`${styles.badge} ${styles[badgeTone]}`}
        >
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      )}
    </AntButton>
  )
})
