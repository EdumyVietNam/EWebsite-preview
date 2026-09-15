import { beforeAll, describe, expect, it } from 'vitest'
import { i18n, initializeI18n } from '@/shared/i18n'
import { createLoginSchema } from './login.schema'

describe('login schema translations', () => {
  beforeAll(() => initializeI18n())

  it('uses Vietnamese validation messages', () => {
    const result = createLoginSchema(
      i18n.getFixedT('vi', 'translation', 'auth.login'),
    ).safeParse({
      email: 'invalid',
      password: '',
    })

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      'Email không hợp lệ',
      'Vui lòng nhập mật khẩu',
    ])
  })

  it('uses English validation messages', () => {
    const result = createLoginSchema(
      i18n.getFixedT('en', 'translation', 'auth.login'),
    ).safeParse({
      email: 'invalid',
      password: '',
    })

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      'Please enter a valid email address',
      'Please enter your password',
    ])
  })
})
