import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { lazy, type FC } from 'react'
import { RootLayout } from '@/app/layouts/root-layout'
import {
  CanonicalLocaleRedirect,
  LocaleBoundary,
} from './locale-routing'

const HomePage = lazy(() => import('@/features/common/home/pages/home'))
const LoginPage = lazy(() => import('@/features/auth/login/pages/login'))
const NotFoundPage = lazy(
  () => import('@/features/common/not-found/pages/not-found'),
)

const router = createBrowserRouter([
  { path: '/', element: <CanonicalLocaleRedirect /> },
  { path: '/login', element: <CanonicalLocaleRedirect /> },
  {
    path: ':language',
    element: <LocaleBoundary />,
    children: [
      {
        element: <RootLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'login', element: <LoginPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])

export const AppRouter: FC = () => <RouterProvider router={router} />

export { RequireAuth, RequirePolicy } from './route-guards'
