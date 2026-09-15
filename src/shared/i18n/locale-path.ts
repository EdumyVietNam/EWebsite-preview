import {
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  normalizeLanguage,
  type SupportedLanguage,
} from './languages'

export const getUrlLanguage = (
  pathname: string,
): SupportedLanguage | null => {
  const firstSegment = pathname.split('/').filter(Boolean)[0]?.toLowerCase()
  return isSupportedLanguage(firstSegment) ? firstSegment : null
}

export const buildLocalizedPath = (
  language: SupportedLanguage,
  pathname: string,
) => {
  const normalizedPathname = pathname.startsWith('/')
    ? pathname
    : `/${pathname}`
  const currentLanguage = getUrlLanguage(normalizedPathname)

  if (currentLanguage) {
    const remainingPath = normalizedPathname.slice(currentLanguage.length + 1)
    return `/${language}${remainingPath || ''}`
  }

  return normalizedPathname === '/'
    ? `/${language}`
    : `/${language}${normalizedPathname}`
}

export const resolveLanguage = (
  urlLanguage: string | null | undefined,
  storedLanguage: string | null | undefined,
  browserLanguage: string | null | undefined,
): SupportedLanguage => {
  if (isSupportedLanguage(urlLanguage)) return urlLanguage

  const stored = storedLanguage?.trim().toLowerCase().split(/[-_]/)[0]
  if (isSupportedLanguage(stored)) return stored

  return browserLanguage
    ? normalizeLanguage(browserLanguage)
    : DEFAULT_LANGUAGE
}
