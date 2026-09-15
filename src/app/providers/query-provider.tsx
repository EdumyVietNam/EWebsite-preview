import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState, type FC, type ReactNode } from 'react'
import { AUTH_UNAUTHORIZED_EVENT } from '@/shared/api'

interface QueryProviderProps {
  children: ReactNode
}

export const QueryProvider: FC<QueryProviderProps> = ({ children }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 2,
            refetchOnWindowFocus: false,
            staleTime: 5 * 60 * 1000,
          },
        },
      }),
  )

  useEffect(() => {
    const clearAuthenticatedCache = () => queryClient.clear()

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, clearAuthenticatedCache)
    return () =>
      window.removeEventListener(
        AUTH_UNAUTHORIZED_EVENT,
        clearAuthenticatedCache,
      )
  }, [queryClient])

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
