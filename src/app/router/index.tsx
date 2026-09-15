import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { lazy, type FC } from 'react'
import { RootLayout } from '@/app/layouts/root-layout'

const HomePage = lazy(() => import('@/pages/home'))
const LoginPage = lazy(() => import('@/pages/login'))
const NotFoundPage = lazy(() => import('@/pages/not-found'))

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export const AppRouter: FC = () => <RouterProvider router={router} />

export { RequireAuth, RequirePolicy } from './route-guards'
