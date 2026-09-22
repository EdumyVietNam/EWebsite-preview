import { Link } from 'react-router-dom'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { InfoIcon, MailIcon } from '@/shared/icons'
import { AuthPageHeader } from '../../register/_components/auth-page-header'
import styles from '../../register/pages/register.module.scss'

const ResetEmailPage = () => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.resetEmail })
  const { buildPath } = useLocaleRouter()

  return (
    <main className={styles.statePage}>
      <AuthPageHeader />
      <section className={styles.stateCard}>
        <span className={styles.stateIcon}><MailIcon aria-hidden focusable={false} /></span>
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
        <p className={styles.tip}><InfoIcon aria-hidden focusable={false} />{t('tip')}</p>
        <p className={styles.backHint}><Link to={buildPath('/forgot-password')}>{t('retry')}</Link></p>
        <p className={styles.backHint}><Link to={buildPath('/login')}>{t('backToLogin')}</Link></p>
      </section>
    </main>
  )
}

export default ResetEmailPage
