import { Link, useLocation } from 'react-router-dom'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { InfoIcon, MailIcon } from '@/shared/icons'
import { AuthPageHeader } from '../_components/auth-page-header'
import styles from './register.module.scss'

interface CheckEmailLocationState {
  email?: string
}

const CheckEmailPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.checkEmail,
  })
  const { buildPath } = useLocaleRouter()
  const location = useLocation()
  const state = location.state as CheckEmailLocationState | null
  const email = state?.email?.trim()

  return (
    <main className={styles.statePage}>
      <AuthPageHeader />
      <section className={styles.stateCard}>
        <span className={styles.stateIcon}>
          <MailIcon aria-hidden focusable={false} />
        </span>
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
        {email && <strong className={styles.emailBadge}>{email}</strong>}
        <p className={styles.tip}>
          <InfoIcon aria-hidden focusable={false} />
          {t('tip')}
        </p>
        <p className={styles.backHint}>
          {t('backPrompt')}{' '}
          <Link to={buildPath('/login')}>{t('backAction')}</Link>
        </p>
      </section>
    </main>
  )
}

export default CheckEmailPage
