import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { certificateQueryOptions } from '@/entities/queries/course-module/certificate.query'

export const useProfileCertificates = (sessionUserId: string) => {
  const query = useQuery(certificateQueryOptions.getMyCourseCertificates(sessionUserId))
  const [selectedCertificateId, setSelectedCertificateId] = useState<number | null>(null)
  const certificates = query.data ?? []
  const selectedCertificate = certificates.find((item) => item.id === selectedCertificateId)

  // Reconcile selection when a refetch removes the row or makes the list unavailable.
  if (selectedCertificateId !== null && (!selectedCertificate || query.isError)) {
    setSelectedCertificateId(null)
  }

  return { query, certificates, selectedCertificate, setSelectedCertificateId }
}
