import type { ComponentProps } from 'react'
import { DatePicker as AntDatePicker } from 'antd'

const appDatePickerBase = (
  props: ComponentProps<typeof AntDatePicker>,
) => <AntDatePicker {...props} />

/** Ant Design DatePicker with EDUMY theme tokens and native picker variants. */
export const AppDatePicker = Object.assign(appDatePickerBase, {
  _InternalPanelDoNotUseOrYouWillBeFired:
    AntDatePicker._InternalPanelDoNotUseOrYouWillBeFired,
  _InternalRangePanelDoNotUseOrYouWillBeFired:
    AntDatePicker._InternalRangePanelDoNotUseOrYouWillBeFired,
  MonthPicker: AntDatePicker.MonthPicker,
  QuarterPicker: AntDatePicker.QuarterPicker,
  RangePicker: AntDatePicker.RangePicker,
  TimePicker: AntDatePicker.TimePicker,
  WeekPicker: AntDatePicker.WeekPicker,
  YearPicker: AntDatePicker.YearPicker,
  generatePicker: AntDatePicker.generatePicker,
}) as typeof AntDatePicker

export type {
  DatePickerProps as AppDatePickerProps,
  MonthPickerProps as AppMonthPickerProps,
  RangePickerProps as AppRangePickerProps,
  WeekPickerProps as AppWeekPickerProps,
} from 'antd/es/date-picker'
