import { lazy, Suspense, useEffect, type FC } from 'react'
import {
  Navigate,
  Outlet,
  useLocation,
  useParams,
} from 'react-router-dom'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { buildLocalizedPath, resolveLanguage } from '@/shared/lib/i18n/locale-path'
import { changeLanguage, getCurrentLanguage } from '@/shared/lib/i18n/config'
import { isSupportedLanguage } from '@/shared/lib/i18n/languages'
import { getLanguagePreference } from '@/shared/stores/language'

const NotFoundPage = lazy(
  () => import('@/features/common/not-found/pages/not-found'),
)

export const LocaleBoundary: FC = () => {
  const { language } = useParams()
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  })
  const currentLanguage = getCurrentLanguage()

  useEffect(() => {
    if (isSupportedLanguage(language) && currentLanguage !== language) {
      void changeLanguage(language)
    }
  }, [currentLanguage, language])

  if (!isSupportedLanguage(language)) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center">
            {t('loading')}
          </div>
        }
      >
        <NotFoundPage />
      </Suspense>
    )
  }

  if (currentLanguage !== language) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        {t('loading')}
      </div>
    )
  }

  return <Outlet />
}

export const CanonicalLocaleRedirect: FC = () => {
  const location = useLocation()
  const language = resolveLanguage(
    null,
    getLanguagePreference(),
    typeof navigator === 'undefined' ? null : navigator.language,
  )
  const pathname = buildLocalizedPath(language, location.pathname)

  return (
    <Navigate
      to={`${pathname}${location.search}${location.hash}`}
      replace
    />
  )
}
