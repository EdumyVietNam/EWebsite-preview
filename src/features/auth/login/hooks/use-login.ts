import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { ZodType } from 'zod'
import { authMutationOptions } from '@/entities/queries/authen-module/auth.query'
import { getApiError } from '@/shared/api/api-error'
import { resolveDefaultLandingPath } from '@/shared/auth/authorization'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { getAuthRoles, useAuthStore } from '@/shared/stores/auth'
import { toast } from '@/shared/ui/toast/toast-store'
import { getSafeReturnUrl } from '@/shared/utils/safe-return-url'
import { useCompleteAuthentication } from '../../_shared/hooks/use-complete-authentication'

export interface LoginFormValues {
  email: string
  password: string
}

export const useLogin = (
  loginSchema: ZodType<LoginFormValues, LoginFormValues>,
) => {
  const { t, i18n } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  })
  const { navigate, searchParams, buildPath } = useLocaleRouter()
  const requestedReturnUrl = searchParams.get('returnUrl')
  const roles = useAuthStore((state) => state.roles)
  const returnUrl = getSafeReturnUrl(
    requestedReturnUrl,
    buildPath(resolveDefaultLandingPath(roles)),
  )
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const completeAuthentication = useCompleteAuthentication()
  const [isLoadingCurrentUser, setIsLoadingCurrentUser] = useState(false)
  const loginMutation = useMutation(authMutationOptions.login())
  const resolvedLanguage = i18n.resolvedLanguage ?? i18n.language
  const previousLanguage = useRef(resolvedLanguage)
  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    if (previousLanguage.current === resolvedLanguage) return
    previousLanguage.current = resolvedLanguage

    if (Object.keys(errors).length > 0) {
      void trigger()
    }
  }, [errors, resolvedLanguage, trigger])

  const submit = handleSubmit((payload) => {
    loginMutation.mutate(payload, {
      onSuccess: async (response) => {
        if (!response.accessToken) {
          toast.error(t('errors.missingAccessToken'))
          return
        }

        setIsLoadingCurrentUser(true)
        try {
          await completeAuthentication(
            {
              accessToken: response.accessToken,
              refreshToken: response.refreshToken,
            },
            t('errors.missingAccessToken'),
          )

          const destination = getSafeReturnUrl(
            requestedReturnUrl,
            buildPath(resolveDefaultLandingPath(getAuthRoles())),
          )
          setIsLoadingCurrentUser(false)
          navigate(destination, { replace: true })
        } catch (error) {
          setIsLoadingCurrentUser(false)
          toast.error(getApiError(error).message)
        }
      },
    })
  })

  return {
    errors,
    isAuthenticated: sessionStatus === 'authenticated',
    isPending: loginMutation.isPending || isLoadingCurrentUser,
    register,
    returnUrl,
    submit,
  }
}
