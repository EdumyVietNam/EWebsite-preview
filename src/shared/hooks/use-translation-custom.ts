import type { KeyPrefix } from 'i18next'
import { useTranslation } from 'react-i18next'
import { defaultNS } from '@/shared/lib/i18n/resources'

interface UseTranslationCustomOptions<
  Prefix extends KeyPrefix<typeof defaultNS>,
> {
  keyPrefix: Prefix
}

export const useTranslationCustom = <
  const Prefix extends KeyPrefix<typeof defaultNS>,
>({ keyPrefix }: UseTranslationCustomOptions<Prefix>) =>
  useTranslation(defaultNS, { keyPrefix })
