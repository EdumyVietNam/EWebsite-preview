import { useMemo } from 'react'
import {
  useNavigate,
  useParams,
  useSearchParams,
  type NavigateFunction,
} from 'react-router-dom'
import { type SupportedLanguage, isSupportedLanguage } from '@/shared/lib/i18n/languages'
import { buildLocalizedPath } from '@/shared/lib/i18n/locale-path'
import { getCurrentLanguage } from '@/shared/lib/i18n/config'

interface UseLocaleRouterReturn {
  navigate: NavigateFunction
  language: SupportedLanguage
  searchParams: URLSearchParams
  buildPath: (pathname: string) => string
}

export const useLocaleRouter = (): UseLocaleRouterReturn => {
  const navigate = useNavigate()
  const { language: urlLanguage } = useParams()
  const [searchParams] = useSearchParams()

  const language = useMemo(() => {
    return isSupportedLanguage(urlLanguage) ? urlLanguage : getCurrentLanguage()
  }, [urlLanguage])

  const buildPath = useMemo(() => {
    return (pathname: string) => buildLocalizedPath(language, pathname)
  }, [language])

  return {
    navigate,
    language,
    searchParams,
    buildPath,
  }
}
