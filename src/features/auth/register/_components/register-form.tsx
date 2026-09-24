import { useMemo, useState, type FormEventHandler } from 'react'
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import { Link } from 'react-router-dom'
import type { ProvinceResponse } from '@/entities/viewmodels/province-response'
import { Button } from '@/shared/components/button/button'
import { AppSelect } from '@/shared/components/select/app-select'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import {
  CalendarIcon,
  HideIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  ShowIcon,
  User01Icon,
  UserAddIcon,
} from '@/shared/icons'
import type { RegisterFormValues } from '../hooks/use-register'
import styles from '../pages/register.module.scss'

interface RegisterFormProps {
  control: Control<RegisterFormValues>
  errors: FieldErrors<RegisterFormValues>
  isPending: boolean
  isProvinceError: boolean
  isProvinceLoading: boolean
  provinces: ProvinceResponse[]
  register: UseFormRegister<RegisterFormValues>
  selectedProvinceId: string
  submit: FormEventHandler<HTMLFormElement>
  retryProvinces: () => void
}

export const RegisterForm = ({
  control,
  errors,
  isPending,
  isProvinceError,
  isProvinceLoading,
  provinces,
  register,
  selectedProvinceId,
  submit,
  retryProvinces,
}: RegisterFormProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.register,
  })
  const { buildPath } = useLocaleRouter()
  const [visiblePasswords, setVisiblePasswords] = useState({
    password: false,
    confirmation: false,
  })
  const provinceOptions = useMemo(
    () => provinces.filter((province) => province.parentId === null),
    [provinces],
  )
  const wardOptions = useMemo(() => {
    const provinceId = Number(selectedProvinceId)
    return (
      provinceOptions.find((province) => province.id === provinceId)
        ?.children ?? []
    )
  }, [provinceOptions, selectedProvinceId])
  const inputClass = (hasError: boolean) =>
    `${styles.inputWrapper} ${hasError ? styles.inputWrapperError : ''}`

  const togglePassword = (field: 'password' | 'confirmation') => {
    setVisiblePasswords((current) => ({
      ...current,
      [field]: !current[field],
    }))
  }

  return (
    <div className={styles.card}>
      <header className={styles.heading}>
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
      </header>

      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.twoColumns}>
          <div className={styles.field}>
            <label htmlFor="register-last-name">
              {t('fields.lastName')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.lastName))}>
              <User01Icon aria-hidden focusable={false} />
              <input
                {...register('lastName')}
                id="register-last-name"
                autoComplete="family-name"
                aria-invalid={Boolean(errors.lastName)}
                placeholder={t('placeholders.lastName')}
              />
            </div>
            {errors.lastName && (
              <p className={styles.fieldError} role="alert">
                {errors.lastName.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-first-name">
              {t('fields.firstName')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.firstName))}>
              <User01Icon aria-hidden focusable={false} />
              <input
                {...register('firstName')}
                id="register-first-name"
                autoComplete="given-name"
                aria-invalid={Boolean(errors.firstName)}
                placeholder={t('placeholders.firstName')}
              />
            </div>
            {errors.firstName && (
              <p className={styles.fieldError} role="alert">
                {errors.firstName.message}
              </p>
            )}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="register-email">
            {t('fields.email')} <span aria-hidden>*</span>
          </label>
          <div className={inputClass(Boolean(errors.email))}>
            <MailIcon aria-hidden focusable={false} />
            <input
              {...register('email')}
              id="register-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              placeholder={t('placeholders.email')}
            />
          </div>
          {errors.email && (
            <p className={styles.fieldError} role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className={styles.twoColumns}>
          <div className={styles.field}>
            <label htmlFor="register-password">
              {t('fields.password')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.password))}>
              <LockIcon aria-hidden focusable={false} />
              <input
                {...register('password')}
                id="register-password"
                type={visiblePasswords.password ? 'text' : 'password'}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                placeholder={t('placeholders.password')}
              />
              <button
                aria-label={
                  visiblePasswords.password
                    ? t('actions.hidePassword')
                    : t('actions.showPassword')
                }
                className={styles.passwordToggle}
                type="button"
                onClick={() => togglePassword('password')}
              >
                {visiblePasswords.password ? <HideIcon /> : <ShowIcon />}
              </button>
            </div>
            {errors.password && (
              <p className={styles.fieldError} role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-confirm-password">
              {t('fields.confirmPassword')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.confirmPassword))}>
              <LockIcon aria-hidden focusable={false} />
              <input
                {...register('confirmPassword')}
                id="register-confirm-password"
                type={visiblePasswords.confirmation ? 'text' : 'password'}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                placeholder={t('placeholders.confirmPassword')}
              />
              <button
                aria-label={
                  visiblePasswords.confirmation
                    ? t('actions.hidePassword')
                    : t('actions.showPassword')
                }
                className={styles.passwordToggle}
                type="button"
                onClick={() => togglePassword('confirmation')}
              >
                {visiblePasswords.confirmation ? <HideIcon /> : <ShowIcon />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className={styles.fieldError} role="alert">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <div className={styles.twoColumns}>
          <div className={styles.field}>
            <label htmlFor="register-date-of-birth">
              {t('fields.dateOfBirth')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.dateOfBirth))}>
              <CalendarIcon aria-hidden focusable={false} />
              <input
                {...register('dateOfBirth')}
                id="register-date-of-birth"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                placeholder={t('placeholders.dateOfBirth')}
                aria-invalid={Boolean(errors.dateOfBirth)}
              />
            </div>
            {errors.dateOfBirth && (
              <p className={styles.fieldError} role="alert">
                {errors.dateOfBirth.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-gender">
              {t('fields.gender')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.gender))}>
              <Controller
                control={control}
                name="gender"
                render={({ field }) => (
                  <AppSelect<string>
                    {...field}
                    aria-invalid={Boolean(errors.gender)}
                    className={styles.combobox}
                    id="register-gender"
                    onChange={(value) => field.onChange(value ?? '')}
                    options={[
                      { label: t('gender.male'), value: '1' },
                      { label: t('gender.female'), value: '2' },
                      { label: t('gender.other'), value: '0' },
                    ]}
                    placeholder={t('placeholders.gender')}
                    prefix={<UserAddIcon aria-hidden focusable={false} />}
                    status={errors.gender ? 'error' : undefined}
                    value={field.value || undefined}
                    variant="borderless"
                  />
                )}
              />
            </div>
            {errors.gender && (
              <p className={styles.fieldError} role="alert">
                {errors.gender.message}
              </p>
            )}
          </div>
        </div>

        <div className={styles.twoColumns}>
          <div className={styles.field}>
            <label htmlFor="register-province">
              {t('fields.province')}
            </label>
            <div className={inputClass(Boolean(errors.provinceId))}>
              <Controller
                control={control}
                name="provinceId"
                render={({ field }) => (
                  <AppSelect<string>
                    {...field}
                    aria-invalid={Boolean(errors.provinceId)}
                    className={styles.combobox}
                    disabled={isProvinceLoading || isProvinceError}
                    id="register-province"
                    loading={isProvinceLoading}
                    onChange={(value) => field.onChange(value ?? '')}
                    options={provinceOptions.map((province) => ({
                      label: province.name,
                      value: String(province.id),
                    }))}
                    placeholder={
                      isProvinceLoading
                        ? t('province.loading')
                        : t('placeholders.province')
                    }
                    prefix={<MapPinIcon aria-hidden focusable={false} />}
                    status={errors.provinceId ? 'error' : undefined}
                    value={field.value || undefined}
                    variant="borderless"
                  />
                )}
              />
            </div>
            {errors.provinceId && (
              <p className={styles.fieldError} role="alert">
                {errors.provinceId.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-ward">
              {t('fields.ward')}
            </label>
            <div className={inputClass(Boolean(errors.wardId))}>
              <Controller
                control={control}
                name="wardId"
                render={({ field }) => (
                  <AppSelect<string>
                    {...field}
                    aria-invalid={Boolean(errors.wardId)}
                    className={styles.combobox}
                    disabled={!selectedProvinceId || isProvinceLoading}
                    id="register-ward"
                    onChange={(value) => field.onChange(value ?? '')}
                    options={wardOptions.map((ward) => ({
                      label: ward.name,
                      value: String(ward.id),
                    }))}
                    placeholder={t('placeholders.ward')}
                    prefix={<MapPinIcon aria-hidden focusable={false} />}
                    status={errors.wardId ? 'error' : undefined}
                    value={field.value || undefined}
                    variant="borderless"
                  />
                )}
              />
            </div>
            {errors.wardId && (
              <p className={styles.fieldError} role="alert">
                {errors.wardId.message}
              </p>
            )}
          </div>
        </div>

        {isProvinceError && (
          <p className={styles.queryError} role="alert">
            {t('province.error')}{' '}
            <button type="button" onClick={retryProvinces}>
              {t('province.retry')}
            </button>
          </p>
        )}

        <div className={styles.field}>
          <label htmlFor="register-address">{t('fields.address')}</label>
          <div className={inputClass(Boolean(errors.address))}>
            <MapPinIcon aria-hidden focusable={false} />
            <input
              {...register('address')}
              id="register-address"
              autoComplete="street-address"
              aria-invalid={Boolean(errors.address)}
              placeholder={t('placeholders.address')}
            />
          </div>
          {errors.address && (
            <p className={styles.fieldError} role="alert">
              {errors.address.message}
            </p>
          )}
        </div>

        <label className={styles.terms}>
          <input {...register('acceptTerms')} type="checkbox" />
          <span>
            {t('terms.prefix')} <strong>{t('terms.service')}</strong>{' '}
            {t('terms.and')} <strong>{t('terms.privacy')}</strong>{' '}
            {t('terms.suffix')}
          </span>
        </label>
        {errors.acceptTerms && (
          <p className={styles.termsError} role="alert">
            {errors.acceptTerms.message}
          </p>
        )}

        <Button
          appearance="primary"
          className={styles.submitButton}
          disabled={isPending}
          htmlType="submit"
        >
          {isPending ? t('actions.pending') : t('actions.submit')}
        </Button>
      </form>

      <p className={styles.loginHint}>
        {t('loginPrompt')}{' '}
        <Link to={buildPath('/login')}>{t('actions.login')}</Link>
      </p>
    </div>
  )
}
