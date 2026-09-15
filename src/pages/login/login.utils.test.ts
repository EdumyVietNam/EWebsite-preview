import { describe, expect, it } from 'vitest'
import { getSafeReturnUrl } from './login.utils'

describe('login return URL', () => {
  it('accepts internal application paths', () => {
    expect(getSafeReturnUrl('/admin/courses?page=2#draft')).toBe(
      '/admin/courses?page=2#draft',
    )
  })

  it('rejects external, protocol-relative, and recursive login URLs', () => {
    expect(getSafeReturnUrl('https://example.com')).toBe('/')
    expect(getSafeReturnUrl('//example.com')).toBe('/')
    expect(getSafeReturnUrl('/login?returnUrl=/login')).toBe('/')
    expect(getSafeReturnUrl('/vi/login?returnUrl=/vi/login', '/vi')).toBe(
      '/vi',
    )
    expect(getSafeReturnUrl('/en/login', '/en')).toBe('/en')
    expect(getSafeReturnUrl(null)).toBe('/')
  })
})
