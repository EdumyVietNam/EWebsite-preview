import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { ZodType } from 'zod'
import { authMutationOptions, userQueryOptions } from '@/entities'
import { authQueryKeys, getApiError } from '@/shared/api'
import { resolveDefaultLandingPath } from '@/shared/auth'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter, useTranslationCustom } from '@/shared/hooks'
import {
  clearAuthTokens,
  getAccessToken,
  getAuthRoles,
  useAuthStore,
} from '@/shared/stores'
import { toast } from '@/shared/ui'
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
  const stageTokens = useAuthStore((state) => state.stageTokens)
  const completeAuthentication = useAuthStore(
    (state) => state.completeAuthentication,
  )
  const queryClient = useQueryClient()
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
        stageTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        })

        if (!getAccessToken()) {
          setIsLoadingCurrentUser(false)
          toast.error(t('errors.missingAccessToken'))
          return
        }

        queryClient.removeQueries({ queryKey: authQueryKeys.currentUser() })

        try {
          const currentUser = await queryClient.fetchQuery(
            userQueryOptions.getCurrent(),
          )
          completeAuthentication(currentUser)

          const destination = getSafeReturnUrl(
            requestedReturnUrl,
            buildPath(resolveDefaultLandingPath(getAuthRoles())),
          )
          setIsLoadingCurrentUser(false)
          navigate(destination, { replace: true })
        } catch (error) {
          clearAuthTokens()
          queryClient.removeQueries({ queryKey: authQueryKeys.currentUser() })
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
