import type { FormEventHandler } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import type { LoginFormValues } from '../hooks/use-login'

interface LoginFormProps {
  errors: FieldErrors<LoginFormValues>
  isPending: boolean
  register: UseFormRegister<LoginFormValues>
  submit: FormEventHandler<HTMLFormElement>
}

export const LoginForm = ({
  errors,
  isPending,
  register,
  submit,
}: LoginFormProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  })

  return (
    <form
      className="w-full max-w-sm space-y-5 rounded-xl bg-white p-8 shadow"
      onSubmit={submit}
      noValidate
    >
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          {t('title')}
        </h1>
        <p className="mt-1 text-sm text-gray-500">{t('description')}</p>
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
        disabled={isPending}
      >
        {isPending ? t('actions.pending') : t('actions.submit')}
      </button>
    </form>
  )
}
