import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, Avatar } from 'antd'
import { catProvinceQueryOptions, profileMutationOptions } from '@/entities'
import { ProfileSidebar } from '@/features/user/_components/profile-sidebar'
import { Button } from '@/shared/components'
import { getApiError } from '@/shared/api'
import { Gender } from '@/shared/constants'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import { CameraIcon } from '@/shared/icons'
import { useAuthStore } from '@/shared/stores'
import { toast } from '@/shared/ui'
import styles from './information.module.scss'

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/bmp'])

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toLocaleUpperCase()

const ProfileInformationPage = () => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileInformation })
  const currentUser = useAuthStore((state) => state.currentUser)
  const queryClient = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [avatarQueued, setAvatarQueued] = useState(false)
  const avatarMutation = useMutation(profileMutationOptions.uploadAvatar(queryClient))
  const provinceQuery = useQuery(catProvinceQueryOptions.getActive())
  const displayName = currentUser?.fullName.trim() || currentUser?.userName || currentUser?.email || ''

  const location = (() => {
    const id = currentUser?.provinceId
    if (id == null) return { province: '', ward: '' }
    const roots = provinceQuery.data?.filter((province) => province.parentId === null) ?? []
    const root = roots.find((province) => province.id === id)
    if (root) return { province: root.name, ward: '' }
    for (const province of roots) {
      const ward = province.children?.find((child) => child.id === id)
      if (ward) return { province: province.name, ward: ward.name }
    }
    return { province: '', ward: '' }
  })()

  const genderLabel = currentUser?.gender === Gender.Male
    ? t('genderMale')
    : currentUser?.gender === Gender.Female
      ? t('genderFemale')
      : currentUser?.gender === Gender.Other
        ? t('genderOther')
        : ''

  const uploadAvatar = (file: File | undefined) => {
    if (!file) return
    if (!allowedImageTypes.has(file.type) || file.size === 0) {
      toast.error(t('avatarInvalid'))
      return
    }
    setAvatarQueued(false)
    avatarMutation.mutate({ file }, {
      onSuccess: () => setAvatarQueued(true),
      onError: (error) => toast.error(getApiError(error).message),
    })
  }

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <ProfileSidebar />
        <section aria-labelledby="profile-information-title" className={styles.main}>
          <div className={styles.heading}>
            <h1 id="profile-information-title">{t('title')}</h1>
            <p>{t('description')}</p>
          </div>

          <div className={styles.card}>
            <div className={styles.avatarBlock}>
              <input
                accept="image/jpeg,image/png,image/webp,image/bmp"
                aria-label={t('avatarChoose')}
                className={styles.fileInput}
                disabled={avatarMutation.isPending}
                onChange={(event) => {
                  uploadAvatar(event.target.files?.[0])
                  event.target.value = ''
                }}
                ref={inputRef}
                type="file"
              />
              <button
                aria-label={t('avatarChoose')}
                className={styles.avatarButton}
                disabled={avatarMutation.isPending}
                onClick={() => inputRef.current?.click()}
                type="button"
              >
                <Avatar className={styles.avatar} size={92} src={currentUser?.avatarUrl || undefined}>
                  {initials(displayName)}
                </Avatar>
                <span className={styles.avatarEdit}><CameraIcon aria-hidden focusable={false} /></span>
              </button>
              <div className={styles.avatarInfo}>
                <h2>{t('avatarTitle')}</h2>
                <p>{avatarMutation.isPending ? t('avatarUploading') : t('avatarHint')}</p>
              </div>
            </div>
            {avatarQueued && <Alert className={styles.notice} message={t('avatarQueued')} showIcon type="info" />}

            <div className={styles.cardHeading}>
              <h2>{t('formTitle')}</h2>
              <p>{t('formDescription')}</p>
            </div>
            <Alert className={styles.notice} message={t('saveUnavailable')} showIcon type="warning" />
            <div className={styles.formGrid}>
              <label className={styles.fullWidth}>
                <span>{t('fullName')}</span>
                <input disabled value={currentUser?.fullName ?? ''} />
              </label>
              <label>
                <span>{t('dateOfBirth')}</span>
                <input disabled type="date" value={currentUser?.dateOfBirth?.slice(0, 10) ?? ''} />
              </label>
              <label>
                <span>{t('gender')}</span>
                <input disabled value={genderLabel} />
              </label>
              <label className={styles.fullWidth}>
                <span>{t('address')}</span>
                <input disabled value={currentUser?.address ?? ''} />
              </label>
              <label>
                <span>{t('province')}</span>
                <input disabled value={location.province || (provinceQuery.isPending ? '…' : '')} />
              </label>
              <label>
                <span>{t('ward')}</span>
                <input disabled value={location.ward || (provinceQuery.isPending ? '…' : '')} />
              </label>
              <label>
                <span>{t('occupation')}</span>
                <input disabled placeholder={t('notAvailable')} />
              </label>
              <label>
                <span>{t('level')}</span>
                <input disabled placeholder={t('levelUnavailable')} />
              </label>
            </div>
            <div className={styles.actions}>
              <Button appearance="primary" disabled>{t('save')}</Button>
            </div>
          </div>

          <div className={`${styles.card} ${styles.accountCard}`}>
            <h2>{t('accountTitle')}</h2>
            <p>{t('accountDescription')}</p>
            <div className={styles.accountGrid}>
              <div><span>{t('email')}</span><strong>{currentUser?.email || t('notProvided')}</strong></div>
              <div><span>{t('phone')}</span><strong>{currentUser?.phoneNumber || t('notProvided')}</strong></div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default ProfileInformationPage
