import { forwardRef } from 'react'
import {
  Input as AntInput,
  type InputProps,
  type InputRef,
} from 'antd'

export type AppInputProps = InputProps

const appInputBase = forwardRef<InputRef, AppInputProps>(function AppInput(
  props,
  ref,
) {
  return <AntInput {...props} ref={ref} />
})

/** Ant Design Input with EDUMY theme tokens and the complete compound API. */
export const AppInput = Object.assign(appInputBase, {
  Group: AntInput.Group,
  OTP: AntInput.OTP,
  Password: AntInput.Password,
  Search: AntInput.Search,
  TextArea: AntInput.TextArea,
})

export type {
  GroupProps as AppInputGroupProps,
  InputRef as AppInputRef,
  PasswordProps as AppInputPasswordProps,
  SearchProps as AppInputSearchProps,
  TextAreaProps as AppInputTextAreaProps,
} from 'antd/es/input'
