import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router-dom'
import { z } from 'zod'
import { authMutationOptions } from '@/entities/queries/authen-module/auth.query'
import { getApiError } from '@/shared/api/api-error'
import { Button } from '@/shared/components/button/button'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { HideIcon, LockIcon, ShowIcon } from '@/shared/icons'
import { clearAuthTokens } from '@/shared/stores/auth'
import { AuthPageHeader } from '../../register/_components/auth-page-header'
import styles from '../../register/pages/register.module.scss'
import pageStyles from './password.module.scss'

type FormValues = { newPassword: string; confirmPassword: string }

const ResetPasswordPage = () => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.resetPassword })
  const { buildPath, navigate, searchParams } = useLocaleRouter()
  const location = useLocation()
  const [token] = useState(() => searchParams.get('token')?.trim() ?? '')
  const queryClient = useQueryClient()
  const mutation = useMutation(authMutationOptions.resetPassword())
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const schema = useMemo(() => z.object({
    newPassword: z.string().min(8, t('passwordMin')),
    confirmPassword: z.string().min(1, t('confirmRequired')),
  }).refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'], message: t('passwordMismatch'),
  }), [t])
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  useEffect(() => {
    if (token && location.search) {
      navigate(location.pathname, { replace: true })
    }
  }, [location.pathname, location.search, navigate, token])

  const submit = handleSubmit((values) => {
    if (!token) return
    mutation.mutate({ token, newPassword: values.newPassword }, {
      onSuccess: () => {
        clearAuthTokens()
        queryClient.clear()
        navigate(buildPath('/reset-success'), {
          replace: true,
          state: { passwordResetCompleted: true },
        })
      },
    })
  })

  return (
    <main className={styles.page}>
      <AuthPageHeader />
      <section className={styles.card}>
        <header className={styles.heading}><h1>{t('title')}</h1><p>{t('description')}</p></header>
        {!token ? (
          <div role="alert" className={pageStyles.errorState}>
            <p>{t('missingToken')}</p>
            <Link to={buildPath('/forgot-password')}>{t('requestNewLink')}</Link>
          </div>
        ) : (
          <form className={styles.form} onSubmit={submit} noValidate>
            <div className={styles.field}>
              <label htmlFor="reset-password">{t('newPassword')}</label>
              <div className={`${styles.inputWrapper} ${errors.newPassword ? styles.inputWrapperError : ''}`}>
                <LockIcon aria-hidden focusable={false} />
                <input {...register('newPassword')} id="reset-password" type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password" placeholder={t('passwordPlaceholder')}
                  aria-invalid={Boolean(errors.newPassword)} aria-describedby={errors.newPassword ? 'reset-password-error' : undefined} />
                <button className={styles.passwordToggle} type="button" onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t('hidePassword') : t('showPassword')}>
                  {showPassword ? <HideIcon aria-hidden focusable={false} /> : <ShowIcon aria-hidden focusable={false} />}
                </button>
              </div>
              {errors.newPassword && <p className={styles.fieldError} id="reset-password-error" role="alert">{errors.newPassword.message}</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="reset-confirm">{t('confirmPassword')}</label>
              <div className={`${styles.inputWrapper} ${errors.confirmPassword ? styles.inputWrapperError : ''}`}>
                <LockIcon aria-hidden focusable={false} />
                <input {...register('confirmPassword')} id="reset-confirm" type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password" placeholder={t('confirmPlaceholder')}
                  aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? 'reset-confirm-error' : undefined} />
                <button className={styles.passwordToggle} type="button" onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? t('hidePassword') : t('showPassword')}>
                  {showConfirm ? <HideIcon aria-hidden focusable={false} /> : <ShowIcon aria-hidden focusable={false} />}
                </button>
              </div>
              {errors.confirmPassword && <p className={styles.fieldError} id="reset-confirm-error" role="alert">{errors.confirmPassword.message}</p>}
            </div>
            {mutation.isError && <div className={pageStyles.errorState} role="alert">
              <p>{getApiError(mutation.error).message}</p>
              <Link to={buildPath('/forgot-password')}>{t('requestNewLink')}</Link>
            </div>}
            <Button appearance="primary" className={styles.submitButton} disabled={mutation.isPending} htmlType="submit">
              {mutation.isPending ? t('pending') : t('submit')}
            </Button>
          </form>
        )}
        <p className={pageStyles.backLink}><Link to={buildPath('/login')}>{t('backToLogin')}</Link></p>
      </section>
    </main>
  )
}

export default ResetPasswordPage
