import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import type { ZodType } from 'zod'
import { authMutationOptions } from '@/entities'
import { getApiError } from '@/shared/api'
import { resolveDefaultLandingPath } from '@/shared/auth'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter, useTranslationCustom } from '@/shared/hooks'
import { getAuthRoles, useAuthStore } from '@/shared/stores'
import { getSafeReturnUrl } from '@/shared/utils'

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
  const setTokens = useAuthStore((state) => state.setTokens)
  const loginMutation = useMutation(authMutationOptions.login())
  const resolvedLanguage = i18n.resolvedLanguage ?? i18n.language
  const previousLanguage = useRef(resolvedLanguage)
  const {
    register,
    handleSubmit,
    setError,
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

  const submit = handleSubmit(async (payload) => {
    try {
      const response = await loginMutation.mutateAsync(payload)
      if (!response.accessToken) {
        setError('root', { message: t('errors.missingAccessToken') })
        return
      }

      setTokens({
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
      })
      const destination = getSafeReturnUrl(
        requestedReturnUrl,
        buildPath(resolveDefaultLandingPath(getAuthRoles())),
      )
      navigate(destination, { replace: true })
    } catch (error) {
      setError('root', { message: getApiError(error).message })
    }
  })

  return {
    errors,
    isAuthenticated: sessionStatus === 'authenticated',
    isPending: loginMutation.isPending,
    register,
    returnUrl,
    submit,
  }
}
