import type { ISODateString } from '@/shared/types/iso-date-string'
import { SupportedLanguage, type SupportedLanguage as Language } from './languages'

const locales: Record<Language, string> = {
  [SupportedLanguage.Vietnamese]: 'vi-VN',
  [SupportedLanguage.English]: 'en-US',
}

export const formatDate = (
  value: ISODateString | Date,
  language: Language,
  options: Intl.DateTimeFormatOptions = {},
) =>
  new Intl.DateTimeFormat(locales[language], options).format(
    value instanceof Date ? value : new Date(value),
  )

export const formatNumber = (
  value: number,
  language: Language,
  options: Intl.NumberFormatOptions = {},
) => new Intl.NumberFormat(locales[language], options).format(value)

export const formatCurrency = (
  value: number,
  language: Language,
  options: Intl.NumberFormatOptions = {},
) =>
  new Intl.NumberFormat(locales[language], {
    ...options,
    style: 'currency',
    currency: 'VND',
  }).format(value)
