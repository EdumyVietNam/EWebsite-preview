import type { Ref } from 'react'
import { Table as AntTable, type TableProps as AntTableProps } from 'antd'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import styles from './table.module.scss'

export type TableProps<RecordType extends object = Record<string, unknown>> =
  AntTableProps<RecordType> & {
    ref?: Ref<React.ComponentRef<typeof AntTable>>
    /** Stretch the table to fill a flex-column container. */
    fillHeight?: boolean
  }

export function TableBase<RecordType extends object = Record<string, unknown>>({
  rootClassName,
  scroll,
  locale,
  fillHeight = false,
  bordered = true,
  ...props
}: TableProps<RecordType>) {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common })
  const noHorizontalScroll = scroll !== undefined && !scroll.x

  return (
    <AntTable<RecordType>
      {...props}
      bordered={bordered}
      rootClassName={[
        styles.table,
        fillHeight && styles.fillHeight,
        noHorizontalScroll && styles.noHorizontalScroll,
        rootClassName,
      ].filter(Boolean).join(' ')}
      scroll={scroll ?? { x: 'max-content' }}
      locale={{ emptyText: t('components.table.empty'), ...locale }}
    />
  )
}
