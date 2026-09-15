import { lazy, type FC } from 'react'
import {
  Navigate,
  Outlet,
  useLocation,
  useParams,
} from 'react-router-dom'
import {
  getRouteAccessDecision,
  type AuthorizationPolicy,
} from '@/shared/auth'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks'
import { buildLocalizedPath, isSupportedLanguage } from '@/shared/i18n'
import { useAuthStore } from '@/shared/stores'

const NotFoundPage = lazy(() => import('@/pages/not-found'))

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
  const { language } = useParams()
  const returnUrl = `${location.pathname}${location.search}${location.hash}`
  const params = new URLSearchParams({ returnUrl })
  const loginPath = isSupportedLanguage(language)
    ? buildLocalizedPath(language, '/login')
    : '/login'

  return <Navigate to={`${loginPath}?${params.toString()}`} replace />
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
