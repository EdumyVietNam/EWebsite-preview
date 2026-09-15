import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { authMutationOptions } from '@/entities'
import { getApiError } from '@/shared/api'
import { useAuthStore } from '@/shared/stores'
import { getSafeReturnUrl } from './login.utils'

const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

type LoginFormValues = z.infer<typeof loginSchema>

const LoginPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const returnUrl = getSafeReturnUrl(searchParams.get('returnUrl'))
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const setTokens = useAuthStore((state) => state.setTokens)
  const loginMutation = useMutation(authMutationOptions.login())
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  if (sessionStatus === 'authenticated') {
    return <Navigate to={returnUrl} replace />
  }

  const submit = handleSubmit(async (payload) => {
    try {
      const response = await loginMutation.mutateAsync(payload)
      if (!response.accessToken) {
        setError('root', { message: 'Máy chủ không trả về access token' })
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
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <form
        className="w-full max-w-sm space-y-5 rounded-xl bg-white p-8 shadow"
        onSubmit={submit}
        noValidate
      >
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Đăng nhập</h1>
          <p className="mt-1 text-sm text-gray-500">
            Đăng nhập để tiếp tục tới trang yêu cầu quyền truy cập.
          </p>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">Email</span>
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
          <span className="text-sm font-medium text-gray-700">Mật khẩu</span>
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
          {loginMutation.isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </main>
  )
}

export default LoginPage
