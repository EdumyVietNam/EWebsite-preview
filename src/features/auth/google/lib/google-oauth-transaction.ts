import { appConfig } from '@/shared/config'
import { isSupportedLanguage, type SupportedLanguage } from '@/shared/lib/i18n/languages'

const GOOGLE_OAUTH_TRANSACTION_KEY = 'edumy-google-oauth'
const GOOGLE_OAUTH_TRANSACTION_TTL_MS = 10 * 60 * 1000

export interface GoogleOAuthTransaction {
  state: string
  redirectUri: string
  language: SupportedLanguage
  returnUrl: string | null
  createdAt: number
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object'

const isGoogleOAuthTransaction = (
  value: unknown,
): value is GoogleOAuthTransaction =>
  isRecord(value) &&
  typeof value.state === 'string' &&
  value.state.length > 0 &&
  typeof value.redirectUri === 'string' &&
  value.redirectUri.length > 0 &&
  isSupportedLanguage(
    typeof value.language === 'string' ? value.language : undefined,
  ) &&
  (value.returnUrl === null || typeof value.returnUrl === 'string') &&
  typeof value.createdAt === 'number'

export const createGoogleOAuthState = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32))

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  )
}

export const getGoogleRedirectUri = () =>
  appConfig.oauth.googleRedirectUri ||
  `${window.location.origin}/auth/callback`

export const saveGoogleOAuthTransaction = (
  transaction: GoogleOAuthTransaction,
) => {
  sessionStorage.setItem(
    GOOGLE_OAUTH_TRANSACTION_KEY,
    JSON.stringify(transaction),
  )
}

export const clearGoogleOAuthTransaction = () => {
  sessionStorage.removeItem(GOOGLE_OAUTH_TRANSACTION_KEY)
}

export const readGoogleOAuthTransaction = () => {
  const storedTransaction = sessionStorage.getItem(
    GOOGLE_OAUTH_TRANSACTION_KEY,
  )

  if (!storedTransaction) return null

  try {
    const transaction: unknown = JSON.parse(storedTransaction)
    if (!isGoogleOAuthTransaction(transaction)) {
      clearGoogleOAuthTransaction()
      return null
    }

    if (
      Date.now() - transaction.createdAt >
      GOOGLE_OAUTH_TRANSACTION_TTL_MS
    ) {
      clearGoogleOAuthTransaction()
      return null
    }

    return transaction
  } catch {
    clearGoogleOAuthTransaction()
    return null
  }
}

export const buildGoogleAuthorizationUrl = (
  authorizationUrl: string,
  state: string,
) => {
  const url = new URL(authorizationUrl)
  if (url.protocol !== 'https:' || url.hostname !== 'accounts.google.com') {
    throw new Error('Invalid Google authorization URL')
  }

  url.searchParams.set('state', state)
  return url.toString()
}
