import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from 'react'
import styles from './toggle-switch.module.scss'

export type ToggleSwitchProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-checked' | 'aria-label' | 'children' | 'onChange' | 'role'
> & {
  'aria-label': string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  checkedText?: string
  uncheckedText?: string
}

export const ToggleSwitch = forwardRef<HTMLButtonElement, ToggleSwitchProps>(
  function ToggleSwitch(
    {
      'aria-label': ariaLabel,
      checked,
      onCheckedChange,
      checkedText = 'ON',
      uncheckedText = 'OFF',
      className,
      onClick,
      ...props
    },
    ref,
  ) {
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event)
      if (!event.defaultPrevented) onCheckedChange(!checked)
    }

    return (
      <button
        {...props}
        ref={ref}
        aria-checked={checked}
        aria-label={ariaLabel}
        className={[styles.switch, className].filter(Boolean).join(' ')}
        data-checked={checked}
        onClick={handleClick}
        role="switch"
        type="button"
      >
        <span className={styles.text}>{checked ? checkedText : uncheckedText}</span>
        <span aria-hidden="true" className={styles.thumb} />
      </button>
    )
  },
)
