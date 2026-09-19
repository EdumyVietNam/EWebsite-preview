import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import styles from './route-error-page.module.scss'

export const RouteErrorPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  })

  return (
    <main className={styles.page} role="alert">
      <div className={styles.card}>
        <h1>{t('pageLoadError.title')}</h1>
        <p>{t('pageLoadError.description')}</p>
        <button onClick={() => window.location.reload()} type="button">
          {t('pageLoadError.reload')}
        </button>
      </div>
    </main>
  )
}
