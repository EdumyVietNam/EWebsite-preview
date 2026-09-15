import { useCallback } from 'react'
import {
  canAccessPolicy,
  hasAnyRole,
  hasRole,
  type AuthRole,
  type AuthorizationPolicy,
} from '@/shared/auth'
import { useAuthStore } from '@/shared/stores'

export const useAuthorization = () => {
  const roles = useAuthStore((state) => state.roles)
  const sessionStatus = useAuthStore((state) => state.sessionStatus)

  return {
    roles,
    sessionStatus,
    isAuthenticated: sessionStatus === 'authenticated',
    hasRole: useCallback((role: AuthRole) => hasRole(roles, role), [roles]),
    hasAnyRole: useCallback(
      (allowedRoles: readonly AuthRole[]) => hasAnyRole(roles, allowedRoles),
      [roles],
    ),
    canAccessPolicy: useCallback(
      (policy: AuthorizationPolicy) => canAccessPolicy(roles, policy),
      [roles],
    ),
  } as const
}
