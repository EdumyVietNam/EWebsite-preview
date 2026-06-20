import { Outlet } from 'react-router-dom'
import { Suspense, type FC } from 'react'

export const RootLayout: FC = () => (
  <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
    <Outlet />
  </Suspense>
)
