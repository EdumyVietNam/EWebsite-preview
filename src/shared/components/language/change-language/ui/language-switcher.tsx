import { useId, type FC } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AppSelect } from '@/shared/components/select/app-select'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { buildLocalizedPath, getUrlLanguage } from '@/shared/lib/i18n/locale-path'
import { SupportedLanguage, type SupportedLanguage as Language } from '@/shared/lib/i18n/languages'
import styles from './language-switcher.module.scss'

export const LanguageSwitcher: FC = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.language,
  })
  const location = useLocation()
  const navigate = useNavigate()
  const language = getUrlLanguage(location.pathname)
  const labelId = useId()

  const handleChange = (nextLanguage: Language) => {
    const pathname = buildLocalizedPath(nextLanguage, location.pathname)
    navigate(`${pathname}${location.search}${location.hash}`)
  }

  return (
    <div className={styles.root}>
      <span id={labelId}>{t('label')}</span>
      <AppSelect<Language>
        aria-labelledby={labelId}
        className={styles.select}
        onChange={handleChange}
        options={[
          {
            label: t('vietnamese'),
            value: SupportedLanguage.Vietnamese,
          },
          {
            label: t('english'),
            value: SupportedLanguage.English,
          },
        ]}
        placeholder={t('placeholder')}
        showSearch={false}
        value={language ?? SupportedLanguage.Vietnamese}
      />
    </div>
  )
}
