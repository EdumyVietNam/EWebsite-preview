import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { getApiError } from '@/shared/api'
import {
  changeLanguage,
  initializeI18n,
  SupportedLanguage,
} from '@/shared/lib/i18n'

describe('localized API errors', () => {
  beforeAll(() => initializeI18n())

  afterEach(() => changeLanguage(SupportedLanguage.Vietnamese))

  it('localizes fallback messages using the current language', async () => {
    await changeLanguage(SupportedLanguage.English)

    expect(getApiError(new AxiosError('Network failure')).message).toBe(
      'Unable to connect to the server',
    )
  })

  it('keeps a backend message ahead of the localized fallback', async () => {
    await changeLanguage(SupportedLanguage.English)
    const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
    const error = new AxiosError(
      'Bad request',
      'ERR_BAD_REQUEST',
      config,
      undefined,
      {
        config,
        data: { error: 'Backend validation message' },
        headers: new AxiosHeaders(),
        status: 400,
        statusText: 'Bad Request',
      },
    )

    expect(getApiError(error).message).toBe('Backend validation message')
  })
})

