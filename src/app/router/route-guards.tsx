import { lazy, type FC } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  getRouteAccessDecision,
  type AuthorizationPolicy,
} from '@/shared/auth'
import { useAuthStore } from '@/shared/stores'

const NotFoundPage = lazy(() => import('@/pages/not-found'))

const LoadingSession = () => (
  <div className="flex min-h-screen items-center justify-center">
    Đang kiểm tra quyền truy cập...
  </div>
)

const LoginRedirect = () => {
  const location = useLocation()
  const returnUrl = `${location.pathname}${location.search}${location.hash}`
  const params = new URLSearchParams({ returnUrl })

  return <Navigate to={`/login?${params.toString()}`} replace />
}

export const RequireAuth: FC = () => {
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const decision = getRouteAccessDecision(sessionStatus, [])

  if (decision === 'loading') return <LoadingSession />
  if (decision === 'login') return <LoginRedirect />
  return <Outlet />
}

interface RequirePolicyProps {
  policy: AuthorizationPolicy
}

export const RequirePolicy: FC<RequirePolicyProps> = ({ policy }) => {
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const roles = useAuthStore((state) => state.roles)
  const decision = getRouteAccessDecision(sessionStatus, roles, policy)

  if (decision === 'loading') return <LoadingSession />
  if (decision === 'login') return <LoginRedirect />
  if (decision === 'not-found') return <NotFoundPage />
  return <Outlet />
}
