import type { PropsWithChildren, RefAttributes } from 'react'
import { Select as AntSelect } from 'antd'
import type {
  BaseOptionType,
  DefaultOptionType,
  RefSelectProps,
  SelectProps,
} from 'antd/es/select'

export type AppSelectProps<
  ValueType = SelectProps['value'],
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
> = SelectProps<ValueType, OptionType>

const appSelectBase = <
  ValueType = SelectProps['value'],
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
>(
  {
    optionFilterProp = 'label',
    showSearch = true,
    ...props
  }: PropsWithChildren<AppSelectProps<ValueType, OptionType>> &
    RefAttributes<RefSelectProps>,
) => (
  <AntSelect<ValueType, OptionType>
    {...props}
    optionFilterProp={optionFilterProp}
    showSearch={showSearch}
  />
)

/** Searchable Ant Design Select with EDUMY theme tokens and native options API. */
export const AppSelect = Object.assign(appSelectBase, {
  OptGroup: AntSelect.OptGroup,
  Option: AntSelect.Option,
})

export type {
  BaseOptionType as AppSelectBaseOptionType,
  DefaultOptionType as AppSelectDefaultOptionType,
  RefSelectProps as AppSelectRef,
}
