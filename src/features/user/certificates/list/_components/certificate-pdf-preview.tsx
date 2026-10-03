import { Skeleton } from 'antd'
import type { MyCourseCertificateResponse } from '@/entities/viewmodels/my-course-certificate-response'
import { ApiErrorState } from '@/shared/components/api-error-state/api-error-state'
import { Dialog } from '@/shared/components/dialog/dialog'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { useCertificatePdfPreview } from '../hooks/use-certificate-pdf-preview'
import styles from '../pages/certificates.module.scss'

interface CertificatePdfPreviewProps {
  certificate: MyCourseCertificateResponse | null
  sessionUserId: string
  onClose: () => void
}

const PdfContent = ({ certificate, sessionUserId }: {
  certificate: MyCourseCertificateResponse
  sessionUserId: string
}) => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileCertificates })
  const preview = useCertificatePdfPreview(certificate.id, sessionUserId)
  const isUnavailable = preview.error?.status === 404

  return (
    <>
      <p className={styles.previewCourse}>{certificate.courseTitle}</p>
      <div className={styles.preview} aria-busy={preview.isLoading}>
        {preview.error ? <ApiErrorState compact error={preview.error}
          title={t(isUnavailable ? 'pdf.unavailable' : 'pdf.failed')}
          description={t(isUnavailable ? 'pdf.unavailableDescription' : 'pdf.failedDescription')}
          onRetry={preview.retry} /> : <>
          {preview.isLoading && <div className={styles.pdfLoading} role="status" aria-label={t('pdf.loading')}>
            <p>{t('pdf.loading')}</p><Skeleton active paragraph={{ rows: 5 }} title={false} />
          </div>}
          {preview.url && <iframe className={styles.pdfFrame} src={preview.url}
            title={t('pdf.frameTitle', { course: certificate.courseTitle })}
            onLoad={preview.onFrameLoad} onError={preview.onFrameError} />}
        </>}
      </div>
    </>
  )
}

export const CertificatePdfPreview = ({ certificate, sessionUserId, onClose }: CertificatePdfPreviewProps) => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileCertificates })
  return (
    <Dialog open={certificate !== null} title={t('pdf.title')} onCancel={onClose} footer={null}
      width="min(64rem, calc(100vw - 2rem))" rootClassName={styles.previewDialog}>
      {certificate && <PdfContent key={`${sessionUserId}:${certificate.id}`}
        certificate={certificate} sessionUserId={sessionUserId} />}
    </Dialog>
  )
}
