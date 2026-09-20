import { Table as AntTable } from 'antd'
import { TableBase } from './table'

/** Generic AntD table with EDUMY styling and native static helpers. */
export const Table = Object.assign(TableBase, {
  Column: AntTable.Column,
  ColumnGroup: AntTable.ColumnGroup,
  Summary: AntTable.Summary,
  EXPAND_COLUMN: AntTable.EXPAND_COLUMN,
  SELECTION_COLUMN: AntTable.SELECTION_COLUMN,
  SELECTION_ALL: AntTable.SELECTION_ALL,
  SELECTION_INVERT: AntTable.SELECTION_INVERT,
  SELECTION_NONE: AntTable.SELECTION_NONE,
})

export type { TableProps } from './table'
