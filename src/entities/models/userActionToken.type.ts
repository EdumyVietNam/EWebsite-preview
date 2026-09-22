import type { TokenType } from '@/shared/constants'
import type { BaseEntity } from '@/shared/types/base-entity'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { ApplicationUser } from './applicationUser.type'

/** Contains a token hash and must never be used as a browser API response. */
export interface UserActionToken extends BaseEntity {
  userId: string
  tokenHash: string
  email: string
  type: TokenType
  expiresAt: ISODateString
  usedAt: ISODateString | null
  user: ApplicationUser
}
