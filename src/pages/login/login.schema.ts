import type { TFunction } from 'i18next'
import { z } from 'zod'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { defaultNS } from '@/shared/i18n'

type LoginTFunction = TFunction<
  typeof defaultNS,
  typeof SP_CONSTANT.TRAN_KEYS_PREFIX.login
>

export const createLoginSchema = (t: LoginTFunction) =>
  z.object({
    email: z.string().trim().email(t('validation.invalidEmail')),
    password: z.string().min(1, t('validation.passwordRequired')),
  })

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>
