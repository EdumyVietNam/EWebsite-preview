import { lazy, type FC } from 'react'
import {
  Navigate,
  Outlet,
  useLocation,
  useMatches,
} from 'react-router-dom'
import { getRouteAccessDecision, resolveDefaultLandingPath } from '@/shared/auth/authorization'
import { type AuthorizationPolicy } from '@/shared/auth/types'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { useAuthStore } from '@/shared/stores/auth'
import type { AppRouteHandle } from './route-types'

const NotFoundPage = lazy(
  () => import('@/features/common/not-found/pages/not-found'),
)

const LoadingSession = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.authorization,
  })

  return (
    <div className="flex min-h-screen items-center justify-center">
      {t('checking')}
    </div>
  )
}

const LoginRedirect = () => {
  const location = useLocation()
  const { buildPath } = useLocaleRouter()
  const returnUrl = `${location.pathname}${location.search}${location.hash}`
  const params = new URLSearchParams({ returnUrl })
  const loginPath = buildPath('/login')

  return <Navigate to={`${loginPath}?${params.toString()}`} replace />
}

export const RequireAuth: FC = () => {
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const decision = getRouteAccessDecision(sessionStatus, [])

  if (decision === 'loading') return <LoadingSession />
  if (decision === 'login') return <LoginRedirect />
  return <Outlet />
}

export const RedirectHomeByRole: FC = () => {
  const matches = useMatches()
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const roles = useAuthStore((state) => state.roles)
  const { buildPath } = useLocaleRouter()
  const currentRouteId = matches
    .map((match) => (match.handle as AppRouteHandle | undefined)?.routeMetadata)
    .filter((metadata) => metadata !== undefined)
    .at(-1)?.id

  if (currentRouteId !== 'home') return <Outlet />

  const decision = getRouteAccessDecision(sessionStatus, roles)
  if (decision === 'loading') return <LoadingSession />
  if (decision !== 'allow') return <Outlet />

  const destination = resolveDefaultLandingPath(roles)
  if (destination === '/' || destination === '/instructor-panel') {
    return <Outlet />
  }

  return <Navigate to={buildPath(destination)} replace />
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
