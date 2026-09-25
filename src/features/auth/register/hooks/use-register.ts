import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { ZodType } from 'zod'
import { authMutationOptions } from '@/entities/queries/authen-module/auth.query'
import { catProvinceQueryOptions } from '@/entities/queries/system-module/cat-province.query'
import type { RegisterRequest } from '@/entities/dtos/register-request'
import { type Gender } from '@/shared/constants'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useAuthStore } from '@/shared/stores/auth'

export interface RegisterFormValues {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  dateOfBirth: string
  gender: string
  provinceId: string
  wardId: string
  address: string
  acceptTerms: boolean
}

export const toRegisterRequest = (
  values: RegisterFormValues,
): RegisterRequest => ({
  firstName: values.firstName.trim(),
  lastName: values.lastName.trim(),
  email: values.email.trim(),
  password: values.password,
  dateOfBirth: `${values.dateOfBirth}T00:00:00.000Z`,
  gender: Number(values.gender) as Gender,
  wardId: values.wardId ? Number(values.wardId) : null,
  address: values.address.trim() || null,
})

export const useRegister = (
  registerSchema: ZodType<RegisterFormValues, RegisterFormValues>,
) => {
  const { navigate, buildPath } = useLocaleRouter()
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const registerMutation = useMutation(authMutationOptions.register())
  const provinceQuery = useQuery(catProvinceQueryOptions.getActive())
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      dateOfBirth: '',
      gender: '',
      provinceId: '',
      wardId: '',
      address: '',
      acceptTerms: false,
    },
  })
  const selectedProvinceId = useWatch({
    control,
    name: 'provinceId',
  })
  const previousProvinceId = useRef(selectedProvinceId)

  useEffect(() => {
    if (previousProvinceId.current !== selectedProvinceId) {
      setValue('wardId', '', { shouldValidate: false })
      previousProvinceId.current = selectedProvinceId
    }
  }, [selectedProvinceId, setValue])

  const submit = handleSubmit((values) => {
    registerMutation.mutate(toRegisterRequest(values), {
      onSuccess: () => {
        navigate(buildPath('/check-email'), {
          replace: true,
          state: { email: values.email.trim() },
        })
      },
    })
  })

  return {
    control,
    errors,
    isAuthenticated: sessionStatus === 'authenticated',
    isPending: registerMutation.isPending,
    provinceQuery,
    register,
    selectedProvinceId,
    submit,
  }
}
