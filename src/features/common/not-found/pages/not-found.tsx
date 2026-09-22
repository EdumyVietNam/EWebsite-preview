import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import styles from './not-found.module.scss'

const NotFoundPage: FC = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.notFound,
  })
  const { buildPath } = useLocaleRouter()

  return (
    <main className={styles.page}>
      <div
        className={styles.glowTop}
        aria-hidden="true"
      />
      <div
        className={styles.glowBottom}
        aria-hidden="true"
      />

      <section
        className={styles.content}
        aria-labelledby="not-found-title"
      >
        <p className={styles.errorCode}>{t('code')}</p>
        <h1
          id="not-found-title"
          className={styles.title}
        >
          {t('title')}
        </h1>
        <p className={styles.description}>{t('description')}</p>

        <Link
          className={styles.homeLink}
          to={buildPath('/')}
        >
          {t('backHome')}
          <svg
            className={styles.arrowIcon}
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7.5 4.5 13 10l-5.5 5.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </section>
    </main>
  )
}

export default NotFoundPage
