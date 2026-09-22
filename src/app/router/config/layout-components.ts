import { lazy } from 'react'

export const AdminLayout = lazy(() =>
  import('@/app/layouts/admin-layout/admin-layout').then((module) => ({
    default: module.AdminLayout,
  })),
)
export const InstructorLayout = lazy(() =>
  import('@/app/layouts/instructor-layout/instructor-layout').then((module) => ({
    default: module.InstructorLayout,
  })),
)
export const UserLayout = lazy(() =>
  import('@/app/layouts/user-layout/user-layout').then((module) => ({
    default: module.UserLayout,
  })),
)
