import type { AuthRole } from '@/shared/auth'

const encode = (value: unknown) =>
  btoa(JSON.stringify(value))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')

export const createTestToken = ({
  expiresAt = Math.floor(Date.now() / 1_000) + 3_600,
  role,
  roleClaim = 'role',
  userId = 'user-1',
}: {
  expiresAt?: number
  role?: AuthRole | AuthRole[]
  roleClaim?: string
  userId?: string
} = {}) =>
  `${encode({ alg: 'none', typ: 'JWT' })}.${encode({
    sub: userId,
    exp: expiresAt,
    ...(role === undefined ? {} : { [roleClaim]: role }),
  })}.test-signature`
