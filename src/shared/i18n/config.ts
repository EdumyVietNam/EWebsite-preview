import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import {
  DEFAULT_LANGUAGE,
  normalizeLanguage,
  type SupportedLanguage,
} from './languages'
import { getUrlLanguage, resolveLanguage } from './locale-path'
import { defaultNS, resources } from './resources'
import {
  getLanguagePreference,
  setLanguagePreference,
} from '@/shared/stores/language'

let initializationPromise: Promise<void> | null = null

const readBrowserLanguage = () =>
  typeof navigator === 'undefined' ? null : navigator.language

const updateDocumentLanguage = (language: SupportedLanguage) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language
  }
}

const init = async (language: SupportedLanguage) => {
  await i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: Object.keys(resources),
    defaultNS,
    fallbackNS: defaultNS,
    interpolation: { escapeValue: false },
    returnNull: false,
    react: { useSuspense: false },
  })
}

export const getCurrentLanguage = (): SupportedLanguage =>
  normalizeLanguage(i18n.resolvedLanguage ?? i18n.language)

export const initializeI18n = () => {
  if (i18n.isInitialized) return Promise.resolve()
  if (initializationPromise) return initializationPromise

  const initialLanguage = resolveLanguage(
    typeof window === 'undefined'
      ? null
      : getUrlLanguage(window.location.pathname),
    getLanguagePreference(),
    readBrowserLanguage(),
  )

  initializationPromise = init(initialLanguage)
    .catch(async (error: unknown) => {
      console.warn('Unable to initialize the selected language; using vi.', error)
      if (!i18n.isInitialized) await init(DEFAULT_LANGUAGE)
    })
    .then(() => {
      const language = getCurrentLanguage()
      setLanguagePreference(language)
      updateDocumentLanguage(language)
      i18n.on('languageChanged', (language) => {
        const normalizedLanguage = normalizeLanguage(language)
        setLanguagePreference(normalizedLanguage)
        updateDocumentLanguage(normalizedLanguage)
      })
    })
    .finally(() => {
      initializationPromise = null
    })

  return initializationPromise
}

export const changeLanguage = async (language: SupportedLanguage) => {
  await initializeI18n()
  setLanguagePreference(language)
  await i18n.changeLanguage(language)
}

export { i18n }
