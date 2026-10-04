import { Skeleton } from 'antd'
import { ProfileCollectionLayout } from '@/features/user/_components/collection/profile-collection-layout'
import { ProfileEmptyState } from '@/features/user/_components/feedback/profile-empty-state'
import { ApiErrorState } from '@/shared/components/api-error-state/api-error-state'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { useAuthStore } from '@/shared/stores/auth'
import { CertificateCard } from '../_components/certificate-card'
import { CertificatePdfPreview } from '../_components/certificate-pdf-preview'
import { useProfileCertificates } from '../hooks/use-profile-certificates'
import styles from './certificates.module.scss'

const CertificateCollection = ({ sessionUserId }: { sessionUserId: string }) => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileCertificates })
  const { query, certificates, selectedCertificate, setSelectedCertificateId } = useProfileCertificates(sessionUserId)

  return (
    <ProfileCollectionLayout title={t('title')} description={t('description')}>
      {query.isPending ? <div className={styles.list} aria-busy="true" aria-label={t('loading')}>
        {Array.from({ length: 3 }, (_, index) => <div className={styles.card} key={index}>
          <Skeleton.Image active className={styles.skeletonImage} />
          <div className={styles.body}><Skeleton active paragraph={{ rows: 3 }} title /></div>
        </div>)}
      </div> : query.isError ? <ApiErrorState title={t('error')} error={query.error}
        isRetrying={query.isFetching} onRetry={() => void query.refetch()} />
        : certificates.length === 0 ? <ProfileEmptyState kind="exams" message={t('empty')} />
          : <div className={styles.list} aria-busy={query.isFetching}>
            {certificates.map((certificate) => <CertificateCard key={certificate.id}
              certificate={certificate} onPreview={setSelectedCertificateId} />)}
          </div>}
      <CertificatePdfPreview certificate={query.isError ? null : selectedCertificate ?? null}
        sessionUserId={sessionUserId} onClose={() => setSelectedCertificateId(null)} />
    </ProfileCollectionLayout>
  )
}

const ProfileCertificatesPage = () => {
  const sessionUserId = useAuthStore((state) => state.currentUser?.id)
  const isAuthenticated = useAuthStore((state) => state.sessionStatus === 'authenticated')
  // Remount private UI on account changes; guard still owns login/returnUrl behavior.
  return isAuthenticated && sessionUserId
    ? <CertificateCollection key={sessionUserId} sessionUserId={sessionUserId} /> : null
}

export default ProfileCertificatesPage
