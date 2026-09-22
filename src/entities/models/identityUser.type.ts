import type { ISODateString } from '@/shared/types/iso-date-string'

/** Fields inherited from Microsoft.AspNetCore.Identity.IdentityUser. */
export interface IdentityUser {
  id: string
  userName: string | null
  normalizedUserName: string | null
  email: string | null
  normalizedEmail: string | null
  emailConfirmed: boolean
  passwordHash: string | null
  securityStamp: string | null
  concurrencyStamp: string | null
  phoneNumber: string | null
  phoneNumberConfirmed: boolean
  twoFactorEnabled: boolean
  lockoutEnd: ISODateString | null
  lockoutEnabled: boolean
  accessFailedCount: number
}
