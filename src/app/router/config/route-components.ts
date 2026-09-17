import { lazy } from 'react'

export const HomePage = lazy(
  () => import('@/features/common/home/pages/home'),
)
export const LoginPage = lazy(
  () => import('@/features/auth/login/pages/login'),
)
export const ManagementDashboardPage = lazy(
  () => import('@/features/admin/dashboard/pages/dashboard'),
)
export const TeachingDashboardPage = lazy(
  () => import('@/features/instructor/dashboard/pages/dashboard'),
)
export const NotFoundPage = lazy(
  () => import('@/features/common/not-found/pages/not-found'),
)
