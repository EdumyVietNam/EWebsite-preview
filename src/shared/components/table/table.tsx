import type { Ref } from 'react'
import { Table as AntTable, type TableProps as AntTableProps } from 'antd'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import styles from './table.module.scss'

export type TableProps<RecordType extends object = Record<string, unknown>> =
  AntTableProps<RecordType> & {
    ref?: Ref<React.ComponentRef<typeof AntTable>>
  }

export function TableBase<RecordType extends object = Record<string, unknown>>({
  rootClassName,
  scroll,
  locale,
  ...props
}: TableProps<RecordType>) {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common })

  return (
    <AntTable<RecordType>
      {...props}
      rootClassName={[styles.table, rootClassName].filter(Boolean).join(' ')}
      scroll={scroll ?? { x: 'max-content' }}
      locale={{ emptyText: t('components.table.empty'), ...locale }}
    />
  )
}
