import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useMemo, useRef } from 'react'
import { useForm } from 'react-hook-form'
import {
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import { authMutationOptions } from '@/entities'
import { LanguageSwitcher } from '@/features/language/change-language'
import { getApiError } from '@/shared/api'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import {
  buildLocalizedPath,
  getCurrentLanguage,
  isSupportedLanguage,
} from '@/shared/i18n'
import { useAuthStore } from '@/shared/stores'
import { createLoginSchema, type LoginFormValues } from './login.schema'
import { getSafeReturnUrl } from './login.utils'

const LoginPage = () => {
  const { t, i18n } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  })
  const navigate = useNavigate()
  const { language: urlLanguage } = useParams()
  const [searchParams] = useSearchParams()
  const language = isSupportedLanguage(urlLanguage)
    ? urlLanguage
    : getCurrentLanguage()
  const homePath = buildLocalizedPath(language, '/')
  const returnUrl = getSafeReturnUrl(
    searchParams.get('returnUrl'),
    homePath,
  )
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const setTokens = useAuthStore((state) => state.setTokens)
  const loginMutation = useMutation(authMutationOptions.login())
  const loginSchema = useMemo(() => createLoginSchema(t), [t])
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

  if (sessionStatus === 'authenticated') {
    return <Navigate to={returnUrl} replace />
  }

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
      navigate(returnUrl, { replace: true })
    } catch (error) {
      setError('root', { message: getApiError(error).message })
    }
  })

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <form
        className="w-full max-w-sm space-y-5 rounded-xl bg-white p-8 shadow"
        onSubmit={submit}
        noValidate
      >
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t('description')}
          </p>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">
            {t('fields.email')}
          </span>
          <input
            {...register('email')}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            type="email"
            autoComplete="email"
          />
          {errors.email && (
            <span className="mt-1 block text-sm text-red-600">
              {errors.email.message}
            </span>
          )}
        </label>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">
            {t('fields.password')}
          </span>
          <input
            {...register('password')}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            type="password"
            autoComplete="current-password"
          />
          {errors.password && (
            <span className="mt-1 block text-sm text-red-600">
              {errors.password.message}
            </span>
          )}
        </label>

        {errors.root && (
          <p className="text-sm text-red-600" role="alert">
            {errors.root.message}
          </p>
        )}

        <button
          className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending
            ? t('actions.pending')
            : t('actions.submit')}
        </button>
      </form>
    </main>
  )
}

export default LoginPage
