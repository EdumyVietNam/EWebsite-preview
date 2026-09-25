import { useEffect, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { authMutationOptions } from '@/entities/queries/authen-module/auth.query'
import { getApiError } from '@/shared/api/api-error'
import { Button } from '@/shared/components/button/button'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import {
  CircleCheckIcon,
  OctagonWarningIcon,
} from '@/shared/icons'
import { AuthPageHeader } from '../_components/auth-page-header'
import styles from './register.module.scss'

const ActiveAccountPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.activeAccount,
  })
  const { buildPath, searchParams } = useLocaleRouter()
  const token = searchParams.get('token')?.trim() ?? ''
  const activation = useMutation(authMutationOptions.activate())
  const requestedToken = useRef<string | null>(null)

  useEffect(() => {
    if (!token || requestedToken.current === token) return
    requestedToken.current = token
    activation.mutate(token)
  }, [activation, token])

  const retry = () => {
    if (!token) return
    activation.reset()
    activation.mutate(token)
  }

  const isMissingToken = !token
  const isError = isMissingToken || activation.isError
  const errorMessage = isMissingToken
    ? t('missingToken')
    : activation.error
      ? getApiError(activation.error).message
      : ''

  return (
    <main className={styles.statePage}>
      <AuthPageHeader />
      <section className={styles.stateCard}>
        {activation.isSuccess ? (
          <>
            <span className={`${styles.stateIcon} ${styles.successIcon}`}>
              <CircleCheckIcon aria-hidden focusable={false} />
            </span>
            <h1>{t('successTitle')}</h1>
            <p>{t('successDescription')}</p>
            <Link className={styles.primaryLink} to={buildPath('/login')}>
              {t('login')}
            </Link>
          </>
        ) : isError ? (
          <>
            <span className={`${styles.stateIcon} ${styles.errorIcon}`}>
              <OctagonWarningIcon aria-hidden focusable={false} />
            </span>
            <h1>{t('errorTitle')}</h1>
            <p>{errorMessage}</p>
            {!isMissingToken && (
              <Button appearance="outline" className={styles.outlineButton} onClick={retry}>
                {t('retry')}
              </Button>
            )}
            <p className={styles.backHint}>
              <Link to={buildPath('/login')}>{t('backToLogin')}</Link>
            </p>
          </>
        ) : (
          <>
            <span className={`${styles.stateIcon} ${styles.loadingIcon}`}>
              <span className={styles.spinner} aria-hidden />
            </span>
            <h1>{t('pendingTitle')}</h1>
            <p>{t('pendingDescription')}</p>
          </>
        )}
      </section>
    </main>
  )
}

export default ActiveAccountPage
