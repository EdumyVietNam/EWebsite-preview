import en from './locales/en.json'
import vi from './locales/vi.json'

type TranslationShape<T> = {
  [Key in keyof T]: T[Key] extends string
    ? string
    : TranslationShape<T[Key]>
}

const enTranslations: TranslationShape<typeof vi> = en

export const defaultNS = 'translation' as const

export const resources = {
  vi: { translation: vi },
  en: { translation: enTranslations },
} as const
