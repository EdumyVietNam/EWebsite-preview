import type { MyCourseCertificateResponse } from '@/entities/viewmodels/my-course-certificate-response'
import { Button } from '@/shared/components/button/button'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { BookOpenIcon } from '@/shared/icons'
import { formatDate } from '@/shared/lib/i18n/formatters'
import styles from '../pages/certificates.module.scss'

interface CertificateCardProps {
  certificate: MyCourseCertificateResponse
  onPreview: (id: number) => void
}

export const CertificateCard = ({ certificate, onPreview }: CertificateCardProps) => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileCertificates })
  const { language } = useLocaleRouter()

  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        <BookOpenIcon aria-hidden focusable={false} />
        {certificate.thumbnailUrl && <img alt="" loading="lazy" src={certificate.thumbnailUrl}
          onError={(event) => { event.currentTarget.hidden = true }} />}
      </div>
      <div className={styles.body}>
        <h2>{certificate.courseTitle}</h2>
        <dl className={styles.metadata}>
          <div><dt>{t('certificateNumber')}</dt><dd>{certificate.certificateNumber}</dd></div>
          <div><dt>{t('issuedAt')}</dt><dd><time dateTime={certificate.issuedAt}>{formatDate(certificate.issuedAt, language)}</time></dd></div>
          {certificate.completedAt && <div><dt>{t('completedAt')}</dt><dd><time dateTime={certificate.completedAt}>{formatDate(certificate.completedAt, language)}</time></dd></div>}
        </dl>
      </div>
      <div className={styles.action}>
        <Button appearance="primary" aria-label={t('viewCertificateFor', { course: certificate.courseTitle })}
          onClick={() => onPreview(certificate.id)}>{t('viewCertificate')}</Button>
      </div>
    </article>
  )
}
