import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import {
  changeLanguage,
  buildLocalizedPath,
  formatCurrency,
  formatDate,
  formatNumber,
  getUrlLanguage,
  i18n,
  initializeI18n,
  normalizeLanguage,
  resolveLanguage,
  resources,
  SupportedLanguage,
} from '@/shared/lib/i18n'

const getLeafPaths = (value: object, prefix = ''): string[] =>
  Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return child !== null && typeof child === 'object'
      ? getLeafPaths(child, path)
      : [path]
  })

describe('i18n configuration', () => {
  const storage = new Map<string, string>()
  const documentElement = { lang: '' }

  beforeAll(async () => {
    vi.stubGlobal('navigator', { language: 'en-US' })
    vi.stubGlobal('document', { documentElement })
    vi.stubGlobal('window', {
      location: { pathname: '/en/login' },
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    })

    await initializeI18n()
  })

  afterAll(() => {
    vi.unstubAllGlobals()
  })

  it('normalizes supported regional language values', () => {
    expect(normalizeLanguage('vi-VN')).toBe(SupportedLanguage.Vietnamese)
    expect(normalizeLanguage('en_US')).toBe(SupportedLanguage.English)
    expect(normalizeLanguage('fr-FR')).toBe(SupportedLanguage.Vietnamese)
  })

  it('resolves URL, stored, browser, and fallback language in order', () => {
    expect(resolveLanguage('vi', 'en', 'en-US')).toBe('vi')
    expect(resolveLanguage(null, 'vi', 'en-US')).toBe('vi')
    expect(resolveLanguage(null, 'invalid', 'en-US')).toBe('en')
    expect(resolveLanguage(null, null, 'fr-FR')).toBe('vi')
    expect(resolveLanguage(null, null, null)).toBe('vi')
  })

  it('gets and replaces the language segment in localized paths', () => {
    expect(getUrlLanguage('/vi/login')).toBe('vi')
    expect(getUrlLanguage('/fr/login')).toBeNull()
    expect(buildLocalizedPath('en', '/vi/login')).toBe('/en/login')
    expect(buildLocalizedPath('vi', '/login')).toBe('/vi/login')
    expect(buildLocalizedPath('vi', '/')).toBe('/vi')
  })

  it('uses the URL locale initially and updates the document language', async () => {
    expect(i18n.resolvedLanguage).toBe('en')
    expect(documentElement.lang).toBe('en')

    await changeLanguage(SupportedLanguage.Vietnamese)
    expect(documentElement.lang).toBe('vi')
  })

  it('keeps Vietnamese and English resource keys in parity', () => {
    expect(getLeafPaths(resources.en.translation).sort()).toEqual(
      getLeafPaths(resources.vi.translation).sort(),
    )
  })

  it('formats numbers and VND currency for the selected locale', () => {
    expect(formatNumber(1234.5, SupportedLanguage.English)).toBe('1,234.5')
    expect(formatNumber(1234.5, SupportedLanguage.Vietnamese)).toBe('1.234,5')
    expect(formatCurrency(1000, SupportedLanguage.English)).toContain('₫')
    expect(
      formatDate('2026-09-15T00:00:00.000Z', SupportedLanguage.English, {
        timeZone: 'UTC',
        year: 'numeric',
      }),
    ).toBe('2026')
  })
})
