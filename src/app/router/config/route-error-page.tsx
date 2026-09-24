import { useEffect } from 'react'
import {
  isRouteErrorResponse,
  useLocation,
  useRouteError,
} from 'react-router-dom'
import { Button } from '@/shared/components/button/button'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import styles from './route-error-page.module.scss'

const CHUNK_ERROR_PATTERN =
  /chunkloaderror|failed to fetch dynamically imported module|importing a module script failed|loading chunk|load failed/i

const getErrorMessage = (error: unknown) => {
  if (isRouteErrorResponse(error)) {
    if (error.data instanceof Error) return error.data.message
    if (typeof error.data === 'string') return error.data
    return `${error.status} ${error.statusText}`.trim()
  }

  if (error instanceof Error) return error.message
  return String(error)
}

export const RouteErrorPage = () => {
  const error = useRouteError()
  const location = useLocation()
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  })

  useEffect(() => {
    const message = getErrorMessage(error)
    const routeError = isRouteErrorResponse(error)

    console.error('[RouteErrorPage] Unhandled route error', {
      event: 'route_error',
      occurredAt: new Date().toISOString(),
      url: `${location.pathname}${location.search}${location.hash}`,
      online: navigator.onLine,
      likelyChunkLoadError: CHUNK_ERROR_PATTERN.test(message),
      status: routeError ? error.status : undefined,
      statusText: routeError ? error.statusText : undefined,
      message,
      stack: error instanceof Error ? error.stack : undefined,
      data: routeError ? error.data : undefined,
      originalError: error,
    })
  }, [error, location.hash, location.pathname, location.search])

  return (
    <main className={styles.page} role="alert">
      <div className={styles.card}>
        <h1>{t('pageLoadError.title')}</h1>
        <p>{t('pageLoadError.description')}</p>
        <Button appearance="primary" onClick={() => window.location.reload()}>
          {t('pageLoadError.reload')}
        </Button>
      </div>
    </main>
  )
}
