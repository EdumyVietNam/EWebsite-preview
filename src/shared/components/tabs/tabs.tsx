import { forwardRef } from 'react'
import { Tabs as AntTabs, type TabsProps as AntTabsProps } from 'antd'
import type { TabsRef } from 'antd/es/tabs'
import styles from './tabs.module.scss'

export type TabsProps = AntTabsProps

/** Native AntD tabs, including TabPane, with EDUMY visual tokens. */
export const Tabs = Object.assign(
  forwardRef<TabsRef, TabsProps>(function Tabs(
    { rootClassName, ...props },
    ref,
  ) {
    return (
      <AntTabs
        {...props}
        ref={ref}
        rootClassName={[styles.tabs, rootClassName].filter(Boolean).join(' ')}
      />
    )
  }),
  { TabPane: AntTabs.TabPane },
)
