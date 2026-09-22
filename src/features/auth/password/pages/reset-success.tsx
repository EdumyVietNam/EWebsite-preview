import { Link, Navigate, useLocation } from 'react-router-dom'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { CircleCheckIcon } from '@/shared/icons'
import { AuthPageHeader } from '../../register/_components/auth-page-header'
import styles from '../../register/pages/register.module.scss'

const ResetSuccessPage = () => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.resetSuccess })
  const { buildPath } = useLocaleRouter()
  const location = useLocation()

  if (!location.state?.passwordResetCompleted) {
    return <Navigate to={buildPath('/forgot-password')} replace />
  }

  return (
    <main className={styles.statePage}>
      <AuthPageHeader />
      <section className={styles.stateCard}>
        <span className={`${styles.stateIcon} ${styles.successIcon}`}><CircleCheckIcon aria-hidden focusable={false} /></span>
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
        <Link className={styles.primaryLink} to={buildPath('/login')}>{t('login')}</Link>
      </section>
    </main>
  )
}

export default ResetSuccessPage
