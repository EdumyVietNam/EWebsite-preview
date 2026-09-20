import { Tabs as AntTabs } from 'antd'
import { TabsBase } from './tabs'

/** Native AntD tabs, including TabPane, with EDUMY visual tokens. */
export const Tabs = Object.assign(TabsBase, { TabPane: AntTabs.TabPane })

export type { TabsProps } from './tabs'
