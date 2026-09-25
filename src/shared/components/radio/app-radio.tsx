import { forwardRef, type ComponentRef } from 'react'
import { Radio as AntRadio, type RadioProps } from 'antd'

export type AppRadioProps = RadioProps

const appRadioBase = forwardRef<
  ComponentRef<typeof AntRadio>,
  AppRadioProps
>(function AppRadio(props, ref) {
  return <AntRadio {...props} ref={ref} />
})

/** Ant Design Radio with EDUMY theme tokens and native Group/Button APIs. */
export const AppRadio = Object.assign(appRadioBase, {
  Button: AntRadio.Button,
  Group: AntRadio.Group,
})

export type {
  RadioChangeEvent as AppRadioChangeEvent,
  RadioGroupProps as AppRadioGroupProps,
  RadioRef as AppRadioRef,
} from 'antd/es/radio'
