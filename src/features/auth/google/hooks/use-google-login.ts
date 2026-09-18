import { useMutation } from '@tanstack/react-query'
import { googleMutationOptions } from '@/entities'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter, useTranslationCustom } from '@/shared/hooks'
import { toast } from '@/shared/ui'
import { getSafeReturnUrl } from '@/shared/utils'
import {
  buildGoogleAuthorizationUrl,
  clearGoogleOAuthTransaction,
  createGoogleOAuthState,
  getGoogleRedirectUri,
  saveGoogleOAuthTransaction,
} from '../lib/google-oauth-transaction'

export const useGoogleLogin = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  })
  const { language, searchParams } = useLocaleRouter()
  const getAuthUrlMutation = useMutation(googleMutationOptions.getAuthUrl())

  const startGoogleLogin = () => {
    const redirectUri = getGoogleRedirectUri()
    const state = createGoogleOAuthState()
    const returnUrl = getSafeReturnUrl(searchParams.get('returnUrl'), '') || null

    getAuthUrlMutation.mutate(redirectUri, {
      onSuccess: (authorizationUrl) => {
        try {
          saveGoogleOAuthTransaction({
            state,
            redirectUri,
            language,
            returnUrl,
            createdAt: Date.now(),
          })

          window.location.assign(
            buildGoogleAuthorizationUrl(authorizationUrl, state),
          )
        } catch {
          clearGoogleOAuthTransaction()
          toast.error(t('errors.googleStartFailed'))
        }
      },
    })
  }

  return {
    isPending: getAuthUrlMutation.isPending,
    startGoogleLogin,
  }
}
