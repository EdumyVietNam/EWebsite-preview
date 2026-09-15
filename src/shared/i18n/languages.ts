export const SupportedLanguage = {
  Vietnamese: 'vi',
  English: 'en',
} as const

export type SupportedLanguage =
  (typeof SupportedLanguage)[keyof typeof SupportedLanguage]

export const DEFAULT_LANGUAGE = SupportedLanguage.Vietnamese
export const LEGACY_LANGUAGE_STORAGE_KEY = 'edumy-language'
export const LANGUAGE_STORAGE_KEY = 'edumy-language-preference'

const supportedLanguages = new Set<string>(Object.values(SupportedLanguage))

export const isSupportedLanguage = (
  value: string | null | undefined,
): value is SupportedLanguage =>
  typeof value === 'string' && supportedLanguages.has(value)

export const normalizeLanguage = (
  value: string | null | undefined,
): SupportedLanguage => {
  const language = value?.trim().toLowerCase().split(/[-_]/)[0]

  return language && supportedLanguages.has(language)
    ? (language as SupportedLanguage)
    : DEFAULT_LANGUAGE
}
