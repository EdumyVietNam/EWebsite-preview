import { ConfigProvider, theme } from 'antd'
import type { FC, ReactNode } from 'react'

interface ThemeProviderProps {
  children: ReactNode
}

export const ThemeProvider: FC<ThemeProviderProps> = ({ children }) => (
  <ConfigProvider
    theme={{
      algorithm: theme.defaultAlgorithm,
      token: {
        colorPrimary: '#1677ff',
      },
    }}
  >
    {children}
  </ConfigProvider>
)
