import { Drawer as AntDrawer, type DrawerProps as AntDrawerProps } from 'antd'
import styles from './drawer.module.scss'

export type DrawerProps = AntDrawerProps

/** Controlled AntD Drawer with EDUMY typography and surface styling. */
export const Drawer = ({ rootClassName, width, size, ...props }: DrawerProps) => (
  <AntDrawer
    {...props}
    rootClassName={[styles.drawer, rootClassName].filter(Boolean).join(' ')}
    size={size}
    width={width ?? (size === undefined ? 'min(28rem, 100vw)' : undefined)}
  />
)
