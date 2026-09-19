import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import { MailIcon } from '@/shared/icons'
import styles from './help-center.module.scss'

const HelpCenterPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.helpCenter,
  })

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <span className={styles.eyebrow}>{t('eyebrow')}</span>
        <h1>{t('title')}</h1>
        <p className={styles.description}>{t('description')}</p>

        <section className={styles.contact} aria-labelledby="help-contact-title">
          <span className={styles.contactIcon} aria-hidden="true">
            <MailIcon focusable={false} />
          </span>
          <div>
            <h2 id="help-contact-title">{t('contactTitle')}</h2>
            <p>{t('contactDescription')}</p>
            <a href="mailto:quangnhathung2005@gmail.com">
              quangnhathung2005@gmail.com
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}

export default HelpCenterPage
