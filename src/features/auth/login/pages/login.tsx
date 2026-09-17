import { useMemo } from 'react'
import { Navigate } from 'react-router-dom'
import { z } from 'zod'
import { LanguageSwitcher } from '@/features/language/change-language'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import { LoginForm } from '../_components/login-form'
import { useLogin } from '../hooks/use-login'

const LoginPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  })
  const loginSchema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t('validation.invalidEmail')),
        password: z.string().min(1, t('validation.passwordRequired')),
      }),
    [t],
  )
  const {
    errors,
    isAuthenticated,
    isPending,
    register,
    returnUrl,
    submit,
  } = useLogin(loginSchema)

  if (isAuthenticated) {
    return <Navigate to={returnUrl} replace />
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <LoginForm
        errors={errors}
        isPending={isPending}
        register={register}
        submit={submit}
      />
    </main>
  )
}

export default LoginPage
