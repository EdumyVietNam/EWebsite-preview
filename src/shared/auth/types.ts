export const AuthRole = {
  Admin: "Admin",
  Maintainer: "Maintainer",
  Instructor: "Instructor",
  User: "User",
} as const;

export type AuthRole = (typeof AuthRole)[keyof typeof AuthRole];

export const AuthorizationPolicy = {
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
  | "authenticated"
  | "anonymous";

export interface JwtClaims {
  userId: string;
  expiresAt: number;
  roles: AuthRole[];
}
