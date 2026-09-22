import { useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { googleMutationOptions } from '@/entities/queries/authen-module/google.query'
import { getApiError } from '@/shared/api/api-error'
import { resolveDefaultLandingPath } from '@/shared/auth/authorization'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { buildLocalizedPath } from '@/shared/lib/i18n/locale-path'
import { getCurrentLanguage } from '@/shared/lib/i18n/config'
import { getAuthRoles } from '@/shared/stores/auth'
import { toast } from '@/shared/ui/toast/toast-store'
import { getSafeReturnUrl } from '@/shared/utils/safe-return-url'
import { useCompleteAuthentication } from '../../_shared/hooks/use-complete-authentication'
import {
  clearGoogleOAuthTransaction,
  readGoogleOAuthTransaction,
} from '../lib/google-oauth-transaction'
import styles from './google-callback.module.scss'

type CallbackStatus = 'loading' | 'error'

const GoogleCallbackPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.googleCallback,
  })
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState<CallbackStatus>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const hasStarted = useRef(false)
  const googleLoginMutation = useMutation(googleMutationOptions.login())
  const completeAuthentication = useCompleteAuthentication()
  const loginPath = buildLocalizedPath(getCurrentLanguage(), '/login')

  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true

    const googleError = searchParams.get('error')
    const code = searchParams.get('code')
    const returnedState = searchParams.get('state')
    const transaction = readGoogleOAuthTransaction()

    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname,
    )

    const failLocally = (message: string) => {
      clearGoogleOAuthTransaction()
      setErrorMessage(message)
      setStatus('error')
      toast.error(message)
    }

    if (googleError) {
      failLocally(
        googleError === 'access_denied'
          ? t('errors.accessDenied')
          : t('errors.googleError'),
      )
      return
    }

    if (!transaction) {
      failLocally(t('errors.expiredTransaction'))
      return
    }

    if (!code || !returnedState || returnedState !== transaction.state) {
      failLocally(t('errors.invalidCallback'))
      return
    }

    clearGoogleOAuthTransaction()
    let exchangeSucceeded = false

    const finishLogin = async () => {
      try {
        const response = await googleLoginMutation.mutateAsync({
          code,
          redirectUri: transaction.redirectUri,
        })
        exchangeSucceeded = true

        if (!response.accessToken) {
          throw new Error(t('errors.missingAccessToken'))
        }

        await completeAuthentication(
          {
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
          },
          t('errors.missingAccessToken'),
        )

        const fallbackPath = buildLocalizedPath(
          transaction.language,
          resolveDefaultLandingPath(getAuthRoles()),
        )
        navigate(
          getSafeReturnUrl(transaction.returnUrl, fallbackPath),
          { replace: true },
        )
      } catch (error) {
        const message = getApiError(error).message
        setErrorMessage(message)
        setStatus('error')

        if (exchangeSucceeded) {
          toast.error(message)
        }
      }
    }

    void finishLogin()
  }, [completeAuthentication, googleLoginMutation, navigate, searchParams, t])

  return (
    <main className={styles.shell}>
      <section className={styles.card} aria-live="polite">
        <Link className={styles.brand} to={loginPath}>
          <img alt="" aria-hidden src="/favicon.png" />
          <span>EDUMY</span>
        </Link>

        {status === 'loading' ? (
          <>
            <span className={styles.spinner} aria-hidden />
            <h1>{t('loading.title')}</h1>
            <p>{t('loading.description')}</p>
          </>
        ) : (
          <>
            <span className={styles.errorIcon} aria-hidden>!</span>
            <h1>{t('error.title')}</h1>
            <p>{errorMessage}</p>
            <Link className={styles.primaryLink} to={loginPath}>
              {t('error.backToLogin')}
            </Link>
          </>
        )}
      </section>
    </main>
  )
}

export default GoogleCallbackPage
