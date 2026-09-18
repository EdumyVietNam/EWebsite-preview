import { useMemo, useState, type FormEventHandler } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { Link } from 'react-router-dom'
import type {
  OccupationResponse,
  ProvinceResponse,
} from '@/entities/viewmodels'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter, useTranslationCustom } from '@/shared/hooks'
import {
  CalendarIcon,
  ChevronDownIcon,
  HideIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  ShowIcon,
  SuitcaseIcon,
  User01Icon,
  UserAddIcon,
} from '@/shared/icons'
import type { RegisterFormValues } from '../hooks/use-register'
import styles from '../pages/register.module.scss'

interface RegisterFormProps {
  errors: FieldErrors<RegisterFormValues>
  isPending: boolean
  isOccupationError: boolean
  isOccupationLoading: boolean
  isProvinceError: boolean
  isProvinceLoading: boolean
  occupations: OccupationResponse[]
  provinces: ProvinceResponse[]
  register: UseFormRegister<RegisterFormValues>
  selectedProvinceId: string
  submit: FormEventHandler<HTMLFormElement>
  retryOccupations: () => void
  retryProvinces: () => void
}

export const RegisterForm = ({
  errors,
  isPending,
  isOccupationError,
  isOccupationLoading,
  isProvinceError,
  isProvinceLoading,
  occupations,
  provinces,
  register,
  selectedProvinceId,
  submit,
  retryOccupations,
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
  const occupationOptions = useMemo(
    () =>
      occupations
        .filter((occupation) => occupation.parentId === null)
        .flatMap((occupation) => [
          { id: occupation.id, name: occupation.name },
          ...(occupation.children ?? []).map((child) => ({
            id: child.id,
            name: `— ${child.name}`,
          })),
        ]),
    [occupations],
  )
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
              <UserAddIcon aria-hidden focusable={false} />
              <select
                {...register('gender')}
                id="register-gender"
                aria-invalid={Boolean(errors.gender)}
              >
                <option value="">{t('placeholders.gender')}</option>
                <option value="1">{t('gender.male')}</option>
                <option value="2">{t('gender.female')}</option>
                <option value="0">{t('gender.other')}</option>
              </select>
              <ChevronDownIcon className={styles.chevron} aria-hidden />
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
              {t('fields.province')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.provinceId))}>
              <MapPinIcon aria-hidden focusable={false} />
              <select
                {...register('provinceId')}
                id="register-province"
                disabled={isProvinceLoading || isProvinceError}
                aria-invalid={Boolean(errors.provinceId)}
              >
                <option value="">
                  {isProvinceLoading
                    ? t('province.loading')
                    : t('placeholders.province')}
                </option>
                {provinceOptions.map((province) => (
                  <option key={province.id} value={province.id}>
                    {province.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className={styles.chevron} aria-hidden />
            </div>
            {errors.provinceId && (
              <p className={styles.fieldError} role="alert">
                {errors.provinceId.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-ward">
              {t('fields.ward')} <span aria-hidden>*</span>
            </label>
            <div className={inputClass(Boolean(errors.wardId))}>
              <MapPinIcon aria-hidden focusable={false} />
              <select
                {...register('wardId')}
                id="register-ward"
                disabled={!selectedProvinceId || isProvinceLoading}
                aria-invalid={Boolean(errors.wardId)}
              >
                <option value="">{t('placeholders.ward')}</option>
                {wardOptions.map((ward) => (
                  <option key={ward.id} value={ward.id}>
                    {ward.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className={styles.chevron} aria-hidden />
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
          <label htmlFor="register-occupation">
            {t('fields.occupation')}
          </label>
          <div className={inputClass(Boolean(errors.occupationId))}>
            <SuitcaseIcon aria-hidden focusable={false} />
            <select
              {...register('occupationId')}
              id="register-occupation"
              disabled={isOccupationLoading || isOccupationError}
              aria-invalid={Boolean(errors.occupationId)}
            >
              <option value="">
                {isOccupationLoading
                  ? t('occupation.loading')
                  : t('placeholders.occupation')}
              </option>
              {occupationOptions.map((occupation) => (
                <option key={occupation.id} value={occupation.id}>
                  {occupation.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon className={styles.chevron} aria-hidden />
          </div>
          {errors.occupationId && (
            <p className={styles.fieldError} role="alert">
              {errors.occupationId.message}
            </p>
          )}
        </div>

        {isOccupationError && (
          <p className={styles.queryError} role="alert">
            {t('occupation.error')}{' '}
            <button type="button" onClick={retryOccupations}>
              {t('occupation.retry')}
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

        <button
          className={styles.submitButton}
          disabled={isPending}
          type="submit"
        >
          {isPending ? t('actions.pending') : t('actions.submit')}
        </button>
      </form>

      <p className={styles.loginHint}>
        {t('loginPrompt')}{' '}
        <Link to={buildPath('/login')}>{t('actions.login')}</Link>
      </p>
    </div>
  )
}
