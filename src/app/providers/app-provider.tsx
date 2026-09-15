import { type FC, type ReactNode } from 'react'
import { QueryProvider } from './query-provider'
import { ThemeProvider } from './theme-provider'
import { AuthSessionProvider } from './auth-session-provider'

interface AppProviderProps {
  children: ReactNode
}

export const AppProvider: FC<AppProviderProps> = ({ children }) => (
  <QueryProvider>
    <ThemeProvider>
      <AuthSessionProvider>{children}</AuthSessionProvider>
    </ThemeProvider>
  </QueryProvider>
)
