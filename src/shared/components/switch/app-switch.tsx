import { forwardRef } from 'react'
import { Switch as AntSwitch, type SwitchProps } from 'antd'

export type AppSwitchProps = SwitchProps

/** Ant Design Switch with EDUMY theme tokens and native accessibility behavior. */
export const AppSwitch = forwardRef<HTMLButtonElement, AppSwitchProps>(
  function AppSwitch(props, ref) {
    return <AntSwitch {...props} ref={ref} />
  },
)

export type {
  SwitchChangeEventHandler as AppSwitchChangeEventHandler,
  SwitchClickEventHandler as AppSwitchClickEventHandler,
} from 'antd/es/switch'
