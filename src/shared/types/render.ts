import type { SupportedLanguage } from '@/shared/lib/i18n/languages'
import type { ISODateString } from '@/shared/types/iso-date-string'

export type AppDate = ISODateString | Date | number | null | undefined

export type TranslationJsonParse = Partial<
  Record<SupportedLanguage, Readonly<Record<string, unknown>>>
>

export interface RenderCurrencyBody {
  value: number
  separator?: '.' | ','
  showUnit?: boolean
  options?: Pick<Intl.NumberFormatOptions, 'notation' | 'maximumFractionDigits' | 'minimumFractionDigits'>
}

export type EnumDescriptions = Readonly<
  Record<string, Partial<Record<SupportedLanguage, Readonly<Record<number, string>>>>>
>
