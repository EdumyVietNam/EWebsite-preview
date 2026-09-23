import type { PropsWithChildren, RefAttributes } from 'react'
import { Select as AntSelect } from 'antd'
import { AppCheckbox } from '@/shared/components/checkbox/app-checkbox'
import type {
  BaseOptionType,
  DefaultOptionType,
  RefSelectProps,
  SelectProps,
} from 'antd/es/select'
import styles from './app-select.module.scss'

interface OptionStateIconProps {
  disabled?: boolean
  isSelected?: boolean
}

const renderOptionCheckbox = ({
  disabled,
  isSelected,
}: OptionStateIconProps) => (
  <AppCheckbox
    aria-hidden
    checked={Boolean(isSelected)}
    className={styles.optionCheckbox}
    disabled={Boolean(disabled)}
    tabIndex={-1}
  />
)

export type AppSelectProps<
  ValueType = SelectProps['value'],
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
> = SelectProps<ValueType, OptionType>

const appSelectBase = <
  ValueType = SelectProps['value'],
  OptionType extends BaseOptionType | DefaultOptionType = DefaultOptionType,
>(
  {
    menuItemSelectedIcon,
    mode,
    optionFilterProp = 'label',
    showSearch = true,
    ...props
  }: PropsWithChildren<AppSelectProps<ValueType, OptionType>> &
    RefAttributes<RefSelectProps>,
) => (
  <AntSelect<ValueType, OptionType>
    {...props}
    menuItemSelectedIcon={
      menuItemSelectedIcon ??
      (mode === 'multiple' || mode === 'tags'
        ? renderOptionCheckbox
        : undefined)
    }
    mode={mode}
    optionFilterProp={optionFilterProp}
    showSearch={showSearch}
  />
)

/** Searchable Select; multiple modes render checkbox option states by default. */
export const AppSelect = Object.assign(appSelectBase, {
  OptGroup: AntSelect.OptGroup,
  Option: AntSelect.Option,
})

export type {
  BaseOptionType as AppSelectBaseOptionType,
  DefaultOptionType as AppSelectDefaultOptionType,
  RefSelectProps as AppSelectRef,
}
