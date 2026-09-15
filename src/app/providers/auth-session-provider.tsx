import { useEffect, type FC, type ReactNode } from 'react'
import { useAuthStore } from '@/shared/stores'
import { ensureAuthSession } from './auth-session'

interface AuthSessionProviderProps {
  children: ReactNode
}

export const AuthSessionProvider: FC<AuthSessionProviderProps> = ({
  children,
}) => {
  const hasHydrated = useAuthStore((state) => state.hasHydrated)
  const sessionStatus = useAuthStore((state) => state.sessionStatus)

  useEffect(() => {
    if (hasHydrated && sessionStatus === 'hydrating') {
      void ensureAuthSession()
    }
  }, [hasHydrated, sessionStatus])

  if (
    !hasHydrated ||
    sessionStatus === 'hydrating' ||
    sessionStatus === 'refreshing'
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Đang khôi phục phiên đăng nhập...
      </div>
    )
  }

  return children
}
