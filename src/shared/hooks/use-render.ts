import { useCallback, useState } from 'react'
import { Gender, GeneralStatus } from '@/shared/constants'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { formatCurrency, formatDate, formatNumber } from '@/shared/lib/i18n/formatters'
import { normalizeLanguage } from '@/shared/lib/i18n/languages'
import type { AppDate, EnumDescriptions, RenderCurrencyBody } from '@/shared/types/render'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const parseDate = (value: AppDate) => {
  if (value === null || value === undefined || value === '') return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Enum data is supplied by the caller so shared hooks stay independent of entities. */
export const useRender = <const Descriptions extends EnumDescriptions = EnumDescriptions>(
  enumDescriptions?: Descriptions,
) => {
  const { t, i18n } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  })
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language)
  const [, setTick] = useState(0)

  const renderGender = (gender: Gender | null | undefined = Gender.Other) => {
    switch (gender) {
      case Gender.Male: return t('gender.male')
      case Gender.Female: return t('gender.female')
      case Gender.Other: return t('gender.other')
      default: return ''
    }
  }

  const renderTranslation = (
    trans: unknown,
    fieldKey: string,
    defaultValue: string | number | boolean = '',
  ): string | number | boolean => {
    if (!fieldKey) return defaultValue
    try {
      const parsed: unknown = typeof trans === 'string' ? JSON.parse(trans) : trans
      if (!isRecord(parsed)) return defaultValue
      const fields = parsed[language]
      const value = isRecord(fields) ? fields[fieldKey] : undefined
      return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
        ? value
        : defaultValue
    } catch {
      return defaultValue
    }
  }

  const valueOrEmptyChar = <Value,>(value: Value, charFallback = '-') =>
    value === null || value === undefined || value === '' ? charFallback : value

  const renderCurrency = useCallback(({ value, separator, showUnit = false, options }: RenderCurrencyBody) => {
    if (!Number.isFinite(value)) return '-'
    if (!separator) {
      return showUnit
        ? formatCurrency(value, language, options)
        : formatNumber(value, language, { maximumFractionDigits: 0, ...options })
    }
    const amount = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0, ...options })
      .format(value).replaceAll(',', separator)
    return showUnit ? `${amount} VND` : amount
  }, [language])

  const renderDate = (value: AppDate, options: Intl.DateTimeFormatOptions = {}) => {
    const date = parseDate(value)
    return date ? formatDate(date, language, options) : '-'
  }

  const isStatusActive = (status?: GeneralStatus | null) => status === GeneralStatus.Active
  const forceUpdate = () => setTick((tick) => tick + 1)

  const renderDayOfTheWeek = (value: AppDate) =>
    renderDate(value, { weekday: 'long' })

  const renderEnumText = (key: Extract<keyof Descriptions, string>, value: number | null | undefined) => {
    if (value === null || value === undefined) return ''
    const enumKey = key.startsWith('cat')
      ? key.charAt(3).toLowerCase() + key.slice(4)
      : key
    const descriptions: EnumDescriptions | undefined = enumDescriptions
    return (descriptions?.[key] ?? descriptions?.[enumKey])?.[language]?.[value] ?? String(value)
  }

  return {
    renderGender,
    renderTranslation,
    valueOrEmptyChar,
    renderCurrency,
    renderDate,
    isStatusActive,
    forceUpdate,
    renderDayOfTheWeek,
    renderEnumText,
  }
}
