import { describe, expect, it } from 'vitest'
import { Gender } from '@/shared/constants'
import {
  type RegisterFormValues,
  toRegisterRequest,
} from '../use-register'

const values: RegisterFormValues = {
  firstName: ' An ',
  lastName: ' Nguyen ',
  email: ' learner@example.com ',
  password: 'Password123',
  confirmPassword: 'Password123',
  dateOfBirth: '2000-05-12',
  gender: String(Gender.Other),
  provinceId: '79',
  wardId: '26734',
  address: ' 12 Nguyen Hue ',
  acceptTerms: true,
}

describe('register request mapping', () => {
  it('maps form values to the existing backend RegisterRequest contract', () => {
    expect(toRegisterRequest(values)).toEqual({
      firstName: 'An',
      lastName: 'Nguyen',
      email: 'learner@example.com',
      password: 'Password123',
      dateOfBirth: '2000-05-12T00:00:00.000Z',
      gender: Gender.Other,
      wardId: 26734,
      address: '12 Nguyen Hue',
    })
  })

  it('maps an empty optional address to null', () => {
    expect(toRegisterRequest({ ...values, address: '  ' }).address).toBeNull()
  })
})
