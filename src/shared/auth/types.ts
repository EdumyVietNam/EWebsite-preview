import type { Gender, GeneralStatus } from "@/shared/constants";
import type { ISODateString } from "@/shared/types";

export const AuthRole = {
  Admin: "Admin",
  Maintainer: "Maintainer",
  Instructor: "Instructor",
  User: "User",
} as const;

export type AuthRole = (typeof AuthRole)[keyof typeof AuthRole];

export const AuthorizationPolicy = {
  Public: "Public",
  AdminOnly: "AdminOnly",
  AdminOrMaintainer: "AdminOrMaintainer",
  InstructorOnly: "InstructorOnly",
  AdminOrInstructor: "AdminOrInstructor",
} as const;

export type AuthorizationPolicy =
  (typeof AuthorizationPolicy)[keyof typeof AuthorizationPolicy];

export type SessionStatus =
  | "hydrating"
  | "refreshing"
  | "authenticating"
  | "authenticated"
  | "anonymous";

export interface JwtClaims {
  userId: string;
  expiresAt: number;
  roles: AuthRole[];
}

/** Thong tin nguoi dung hien tai tra ve tu GET /api/v2/User. */
export interface CurrentUser {
  id: string;
  userName: string;
  email: string;
  emailConfirmed: boolean;
  phoneNumber: string | null;
  phoneNumberConfirmed: boolean;
  fullName: string;
  avatarUrl: string | null;
  dateOfBirth: ISODateString | null;
  gender: Gender | null;
  address: string | null;
  provinceId: number | null;
  roles: string[];
  status: GeneralStatus;
  isGoogleLinked: boolean;
  twoFactorEnabled: boolean;
  lockoutEnabled: boolean;
  lockoutEnd: ISODateString | null;
  lastLoginAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString | null;
}
