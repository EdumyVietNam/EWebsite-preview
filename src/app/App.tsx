import type { FC } from 'react'
import { AppProvider } from '@/app/providers/app-provider'
import { AppRouter } from '@/app/router'

const App: FC = () => (
  <AppProvider>
    <AppRouter />
  </AppProvider>
)

export default App
