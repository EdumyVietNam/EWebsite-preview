import type { Gender, GeneralStatus } from "@/shared/constants";
import type { ISODateString } from "@/shared/types/iso-date-string";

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

export interface ProfileCatalogItem {
  id: number;
  name: string | null;
  code: string | null;
  description: string | null;
  status: GeneralStatus;
  parentId: number | null;
}

/** Thông tin người dùng hiện tại trả về từ GET /api/v2/Profile. */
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
  occupationId: number | null;
  levelId: number | null;
  province: ProfileCatalogItem | null;
  occupation: ProfileCatalogItem | null;
  level: ProfileCatalogItem | null;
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
