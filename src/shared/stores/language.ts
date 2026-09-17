import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  isSupportedLanguage,
  LANGUAGE_STORAGE_KEY,
  LEGACY_LANGUAGE_STORAGE_KEY,
  type SupportedLanguage,
} from '@/shared/lib/i18n/languages'

interface LanguageState {
  language: SupportedLanguage | null
  setLanguage: (language: SupportedLanguage) => void
}

const readLegacyLanguage = (): SupportedLanguage | null => {
  try {
    const value =
      typeof window === 'undefined'
        ? null
        : window.localStorage.getItem(LEGACY_LANGUAGE_STORAGE_KEY)
    const language = value?.trim().toLowerCase().split(/[-_]/)[0]
    return isSupportedLanguage(language) ? language : null
  } catch {
    return null
  }
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: readLegacyLanguage(),
      setLanguage: (language) => set({ language }),
    }),
    {
      name: LANGUAGE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ language }) => ({ language }),
    },
  ),
)

export const getLanguagePreference = () =>
  useLanguageStore.getState().language

export const setLanguagePreference = (language: SupportedLanguage) =>
  useLanguageStore.getState().setLanguage(language)
