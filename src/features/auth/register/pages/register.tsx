import { useMemo } from 'react'
import { Navigate } from 'react-router-dom'
import { z } from 'zod'
import { resolveDefaultLandingPath } from '@/shared/auth'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter, useTranslationCustom } from '@/shared/hooks'
import { getAuthRoles } from '@/shared/stores'
import { AuthPageHeader } from '../_components/auth-page-header'
import { RegisterForm } from '../_components/register-form'
import { useRegister } from '../hooks/use-register'
import styles from './register.module.scss'

const RegisterPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.register,
  })
  const { buildPath } = useLocaleRouter()
  const today = new Date().toISOString().slice(0, 10)
  const registerSchema = useMemo(
    () =>
      z
        .object({
          firstName: z
            .string()
            .trim()
            .min(1, t('validation.firstNameRequired'))
            .max(50, t('validation.nameMax')),
          lastName: z
            .string()
            .trim()
            .min(1, t('validation.lastNameRequired'))
            .max(50, t('validation.nameMax')),
          email: z.string().trim().email(t('validation.invalidEmail')),
          password: z.string().min(8, t('validation.passwordMin')),
          confirmPassword: z
            .string()
            .min(1, t('validation.confirmPasswordRequired')),
          dateOfBirth: z
            .string()
            .min(1, t('validation.dateOfBirthRequired'))
            .refine((value) => value <= today, t('validation.dateOfBirthFuture')),
          gender: z.enum(['0', '1', '2'], {
            error: t('validation.genderRequired'),
          }),
          provinceId: z.string().min(1, t('validation.provinceRequired')),
          wardId: z.string().min(1, t('validation.wardRequired')),
          occupationId: z.string(),
          address: z.string().trim().max(250, t('validation.addressMax')),
          acceptTerms: z.boolean().refine(Boolean, {
            message: t('validation.termsRequired'),
          }),
        })
        .refine((values) => values.password === values.confirmPassword, {
          message: t('validation.passwordMismatch'),
          path: ['confirmPassword'],
        }),
    [t, today],
  )
  const {
    errors,
    isAuthenticated,
    isPending,
    occupationQuery,
    provinceQuery,
    register,
    selectedProvinceId,
    submit,
  } = useRegister(registerSchema)

  if (isAuthenticated) {
    return (
      <Navigate
        to={buildPath(resolveDefaultLandingPath(getAuthRoles()))}
        replace
      />
    )
  }

  return (
    <main className={styles.page}>
      <AuthPageHeader />
      <RegisterForm
        errors={errors}
        isPending={isPending}
        isOccupationError={occupationQuery.isError}
        isOccupationLoading={occupationQuery.isPending}
        isProvinceError={provinceQuery.isError}
        isProvinceLoading={provinceQuery.isPending}
        occupations={occupationQuery.data ?? []}
        provinces={provinceQuery.data ?? []}
        register={register}
        selectedProvinceId={selectedProvinceId}
        submit={submit}
        retryOccupations={() => void occupationQuery.refetch()}
        retryProvinces={() => void provinceQuery.refetch()}
      />
    </main>
  )
}

export default RegisterPage
