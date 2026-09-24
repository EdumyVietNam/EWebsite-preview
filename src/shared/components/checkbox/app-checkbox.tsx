import { forwardRef, type ComponentRef } from 'react'
import { Checkbox as AntCheckbox, type CheckboxProps } from 'antd'

export type AppCheckboxProps = CheckboxProps

const appCheckboxBase = forwardRef<
  ComponentRef<typeof AntCheckbox>,
  AppCheckboxProps
>(function AppCheckbox(props, ref) {
  return <AntCheckbox {...props} ref={ref} />
})

/** Ant Design Checkbox with EDUMY theme tokens and native Group API. */
export const AppCheckbox = Object.assign(appCheckboxBase, {
  Group: AntCheckbox.Group,
})

export type {
  CheckboxChangeEvent as AppCheckboxChangeEvent,
  CheckboxGroupProps as AppCheckboxGroupProps,
  CheckboxOptionType as AppCheckboxOptionType,
  CheckboxRef as AppCheckboxRef,
} from 'antd/es/checkbox'
