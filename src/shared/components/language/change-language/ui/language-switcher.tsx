import type { ChangeEvent, FC } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { buildLocalizedPath, getUrlLanguage } from '@/shared/lib/i18n/locale-path'
import { SupportedLanguage, type SupportedLanguage as Language } from '@/shared/lib/i18n/languages'

export const LanguageSwitcher: FC = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.language,
  })
  const location = useLocation()
  const navigate = useNavigate()
  const language = getUrlLanguage(location.pathname)

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextLanguage = event.target.value as Language
    const pathname = buildLocalizedPath(nextLanguage, location.pathname)
    navigate(`${pathname}${location.search}${location.hash}`)
  }

  return (
    <label className="flex items-center gap-2 text-sm text-text-secondary">
      <span>{t('label')}</span>
      <select
        aria-label={t('label')}
        className="rounded-md border border-border-default bg-surface-default px-2 py-1 outline-none focus:border-border-focus"
        onChange={handleChange}
        value={language ?? SupportedLanguage.Vietnamese}
      >
        <option value={SupportedLanguage.Vietnamese}>
          {t('vietnamese')}
        </option>
        <option value={SupportedLanguage.English}>
          {t('english')}
        </option>
      </select>
    </label>
  )
}
